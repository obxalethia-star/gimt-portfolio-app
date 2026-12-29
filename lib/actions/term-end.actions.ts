'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import { getUserCollection, parseTermEndRequest, parseServiceHistory, toObjectId } from '@/lib/accounts';
import { getSessionUser } from '@/lib/better-auth/session';
import { recordAdminActivity } from '@/lib/admin-activity';
import { isAdminRole, isDepartment, isSignUpRole, roleLabel } from '@/lib/markets';

type Result = { success: true; message: string } | { success: false; error: string };
type Quorum = Exclude<TeamRole, 'administrator' | 'alumni'>[];
type ActiveMemberRole = Exclude<TeamRole, 'administrator' | 'alumni'>;

const activeMemberRole = (role: unknown): ActiveMemberRole | null =>
    isSignUpRole(role) && role !== 'administrator' && role !== 'alumni'
        ? role as ActiveMemberRole
        : null;

const EXECUTIVE_COMMITTEE_ROLES: TeamRole[] = [
    'president',
    'vice_president',
    'secretary_general',
    'executive_global_pm',
    'executive_local_pm',
];

const approvalQuorums = (request: TermEndRequestView): Quorum[] => {
    if (request.teamRole === 'vice_president') return [['president', 'secretary_general']];
    if (request.teamRole === 'president') return [['vice_president', 'secretary_general']];
    if (request.teamRole === 'secretary_general') return [['president', 'vice_president']];

    if (EXECUTIVE_COMMITTEE_ROLES.includes(request.teamRole)) {
        return [['president', 'vice_president'], ['vice_president', 'secretary_general']];
    }

    const departmentHead = request.department === 'global'
        ? 'executive_global_pm'
        : request.department === 'local'
            ? 'executive_local_pm'
            : null;
    return departmentHead
        ? [[departmentHead, 'vice_president'], [departmentHead, 'secretary_general']]
        : [];
};

const getCurrentActor = async () => {
    const sessionUser = await getSessionUser();
    const id = sessionUser && toObjectId(sessionUser.id);
    if (!id) return null;
    const users = await getUserCollection();
    const actor = await users.findOne({ _id: id });
    const teamRole = activeMemberRole(actor?.teamRole);
    if (!actor || !teamRole || isAdminRole(actor.teamRole)) return null;
    return {
        id: String(actor._id),
        name: String(actor.name ?? ''),
        teamRole,
        department: isDepartment(actor.department) ? actor.department : 'global',
    };
};

const activeApprovals = async (users: Awaited<ReturnType<typeof getUserCollection>>, request: TermEndRequestView) => {
    const ids = request.approvals.map((approval) => toObjectId(approval.id)).filter((id): id is NonNullable<typeof id> => !!id);
    if (!ids.length) return [] as TermEndApprovalView[];
    const currentMembers = await users.find({ _id: { $in: ids } }, { projection: { teamRole: 1 } }).toArray();
    const rolesById = new Map(currentMembers.map((member) => [String(member._id), member.teamRole]));
    return request.approvals.filter((approval) => rolesById.get(approval.id) === approval.teamRole);
};

const completedQuorum = (request: TermEndRequestView, active: TermEndApprovalView[]) => {
    for (const roles of approvalQuorums(request)) {
        const selected = roles.map((role) => active.find((approval) => approval.teamRole === role));
        if (selected.every((approval): approval is TermEndApprovalView => !!approval)
            && new Set(selected.map((approval) => approval.id)).size === selected.length) {
            return selected;
        }
    }
    return null;
};

const refreshTermViews = () => {
    revalidatePath('/profile');
    revalidatePath('/', 'layout');
};

export async function requestTermEnd(): Promise<Result> {
    try {
        const actor = await getCurrentActor();
        if (!actor) return { success: false, error: 'Sign in with an active member account to request the end of your term' };

        const users = await getUserCollection();
        const memberId = toObjectId(actor.id)!;
        const member = await users.findOne({ _id: memberId });
        const teamRole = activeMemberRole(member?.teamRole);
        if (!member || !teamRole || isAdminRole(member.teamRole)) {
            return { success: false, error: 'Only active members can request the end of a term' };
        }
        const existing = parseTermEndRequest(member.termEndRequest);
        if (existing?.status === 'pending') return { success: false, error: 'Your end-of-term request is already awaiting approval' };
        if (!isDepartment(member.department)) return { success: false, error: 'Your department is missing from your member record' };

        const now = new Date();
        const request: TermEndRequestView = {
            requestId: randomUUID(),
            status: 'pending',
            teamRole,
            department: member.department,
            termYear: now.getFullYear(),
            requestedAt: now.toISOString(),
            approvals: [],
        };
        const updated = await users.updateOne(
            { _id: memberId, teamRole, 'termEndRequest.status': { $ne: 'pending' } },
            { $set: { termEndRequest: request, updatedAt: now } }
        );
        if (updated.modifiedCount !== 1) return { success: false, error: 'Your role or request changed. Refresh the page and try again' };

        await recordAdminActivity({
            action: 'term-end.request',
            summary: `${actor.name} requested the end of their ${roleLabel(request.teamRole)} term (${request.termYear})`,
            actor,
        });
        refreshTermViews();
        return { success: true, message: 'Your request was sent to the required approvers' };
    } catch (error) {
        unstable_rethrow(error);
        console.error('requestTermEnd error:', error);
        return { success: false, error: 'Could not submit your end-of-term request' };
    }
}

export async function getPendingTermEndRequests(): Promise<PendingTermEndRequestView[]> {
    try {
        const actor = await getCurrentActor();
        if (!actor) return [];
        const users = await getUserCollection();
        const requests = await users.find({ 'termEndRequest.status': 'pending' }).toArray();
        const eligible: PendingTermEndRequestView[] = [];

        for (const member of requests) {
            const request = parseTermEndRequest(member.termEndRequest);
            if (String(member._id) === actor.id || !request || request.status !== 'pending'
                || member.teamRole !== request.teamRole || request.department !== member.department) continue;
            const active = await activeApprovals(users, request);
            const roleAlreadyCovered = active.some((approval) => approval.teamRole === actor.teamRole);
            const canSign = approvalQuorums(request).some((quorum) => quorum.includes(actor.teamRole as Quorum[number]))
                && !roleAlreadyCovered;
            if (!canSign || request.approvals.some((approval) => approval.id === actor.id)) continue;
            eligible.push({
                requestId: request.requestId,
                memberId: String(member._id),
                memberName: String(member.name ?? ''),
                teamRole: request.teamRole,
                department: request.department,
                termYear: request.termYear,
                requestedAt: request.requestedAt,
                approvals: request.approvals,
            });
        }

        return eligible.sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
    } catch (error) {
        unstable_rethrow(error);
        console.error('getPendingTermEndRequests error:', error);
        return [];
    }
}

export async function approveTermEndRequest(memberId: string, requestId: string): Promise<Result> {
    try {
        const actor = await getCurrentActor();
        if (!actor) return { success: false, error: 'Sign in with an active member account to approve a request' };
        const targetId = toObjectId(memberId);
        const actorId = toObjectId(actor.id);
        if (!targetId || !actorId || String(targetId) === actor.id) return { success: false, error: 'You cannot approve your own term-end request' };

        const users = await getUserCollection();
        const target = await users.findOne({ _id: targetId });
        const request = target && parseTermEndRequest(target.termEndRequest);
        if (!target || !request || request.status !== 'pending' || request.requestId !== requestId) {
            return { success: false, error: 'That request is no longer pending' };
        }
        if (target.teamRole !== request.teamRole || target.department !== request.department) {
            return { success: false, error: 'The member’s role changed after this request was created' };
        }
        const quorums = approvalQuorums(request);
        if (!quorums.some((quorum) => quorum.includes(actor.teamRole as Quorum[number]))) {
            return { success: false, error: 'Your current role is not an approver for this request' };
        }
        if (request.approvals.some((approval) => approval.id === actor.id)) {
            return { success: false, error: 'You have already approved this request' };
        }
        const alreadyApprovedByRole = await activeApprovals(users, request);
        if (alreadyApprovedByRole.some((approval) => approval.teamRole === actor.teamRole)) {
            return { success: false, error: `A current ${roleLabel(actor.teamRole)} has already approved this request` };
        }

        const approvedAt = new Date().toISOString();
        const approval: TermEndApprovalView = { id: actor.id, name: actor.name, teamRole: actor.teamRole, approvedAt };
        const saved = await users.updateOne(
            {
                _id: targetId,
                teamRole: request.teamRole,
                department: request.department,
                'termEndRequest.requestId': requestId,
                'termEndRequest.status': 'pending',
                'termEndRequest.approvals.id': { $ne: actor.id },
            },
            [{
                $set: {
                    'termEndRequest.approvals': {
                        $concatArrays: [
                            { $ifNull: ['$termEndRequest.approvals', []] },
                            [approval],
                        ],
                    },
                    updatedAt: new Date(approvedAt),
                },
            }]
        );
        if (saved.modifiedCount !== 1) return { success: false, error: 'The request changed or you already signed it' };

        const latest = await users.findOne({ _id: targetId });
        const latestRequest = latest && parseTermEndRequest(latest.termEndRequest);
        if (!latest || !latestRequest || latestRequest.status !== 'pending') {
            refreshTermViews();
            return { success: true, message: 'The request has already been completed' };
        }
        const currentApprovals = await activeApprovals(users, latestRequest);
        const quorum = completedQuorum(latestRequest, currentApprovals);
        if (!quorum) {
            await recordAdminActivity({
                action: 'term-end.approve',
                summary: `${actor.name} approved ${String(latest.name ?? 'a member')}’s ${roleLabel(request.teamRole)} term-end request`,
                actor,
            });
            refreshTermViews();
            return { success: true, message: 'Approval recorded. Another required officer still needs to approve' };
        }

        const completedAt = new Date().toISOString();
        const serviceHistory = parseServiceHistory(latest.serviceHistory);
        const historyEntry: MemberServiceHistoryEntry = {
            teamRole: request.teamRole,
            department: request.department,
            termYear: request.termYear,
            startedAt: typeof latest.roleStartedAt === 'string' ? latest.roleStartedAt : null,
            endedAt: completedAt,
            approvals: quorum,
            recordedAs: 'approved-term-end',
        };
        const completed = await users.updateOne(
            {
                _id: targetId,
                teamRole: request.teamRole,
                department: request.department,
                'termEndRequest.requestId': requestId,
                'termEndRequest.status': 'pending',
                'termEndRequest.approvals.id': { $all: quorum.map((entry) => entry.id) },
            },
            {
                $set: {
                    teamRole: 'alumni',
                    department: 'both',
                    roleStartedAt: null,
                    'termEndRequest.status': 'completed',
                    'termEndRequest.completedAt': completedAt,
                    serviceHistory: [...serviceHistory, historyEntry],
                    updatedAt: new Date(completedAt),
                },
            }
        );
        if (completed.modifiedCount === 1) {
            await recordAdminActivity({
                action: 'term-end.approve',
                summary: `${actor.name} approved ${String(latest.name ?? 'a member')}’s ${roleLabel(request.teamRole)} term-end request`,
                actor,
            });
            await recordAdminActivity({
                action: 'term-end.complete',
                summary: `${String(latest.name ?? 'A member')} completed their ${roleLabel(request.teamRole)} term and became Alumni`,
                actor,
            });
            refreshTermViews();
            return { success: true, message: 'Approval recorded. The member is now Alumni' };
        }

        refreshTermViews();
        return { success: true, message: 'The request was already completed' };
    } catch (error) {
        unstable_rethrow(error);
        console.error('approveTermEndRequest error:', error);
        return { success: false, error: 'Could not approve this end-of-term request' };
    }
}
