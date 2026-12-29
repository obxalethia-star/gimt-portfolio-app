'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { approveTermEndRequest, requestTermEnd } from '@/lib/actions/term-end.actions';
import { departmentLabel, isAdminRole, isAlumniRole, roleLabel } from '@/lib/markets';
import type { Department } from '@/lib/markets';

const dateLabel = (iso: string | null | undefined) => iso
    ? new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Johannesburg' })
    : 'Date not recorded';

const approvalRule = (role: TeamRole | null, department: Department) => {
    if (role === 'vice_president') return 'President and Secretary General approval are required for your request.';
    if (role === 'president') return 'Vice President and Secretary General approval are required for your request.';
    if (role === 'secretary_general') return 'President and Vice President approval are required for your request.';
    if (role === 'executive_global_pm' || role === 'executive_local_pm') return 'The request needs President and Vice President, or Vice President and Secretary General approval.';
    const head = department === 'local' ? 'Local Markets executive' : 'Global Markets executive';
    return `The request needs the ${head} and either the Vice President or Secretary General to approve.`;
};

const TermEndWorkflow = ({ profile, pendingRequests }: { profile: MyProfileView; pendingRequests: PendingTermEndRequestView[] }) => {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();
    const [approving, setApproving] = useState<string | null>(null);
    const canRequest = !!profile.teamRole && !isAdminRole(profile.teamRole) && !isAlumniRole(profile.teamRole);

    const submitRequest = () => startTransition(async () => {
        const result = await requestTermEnd();
        if (!result.success) {
            toast.error('Request not submitted', { description: result.error });
            return;
        }
        toast.success('End-of-term request submitted', { description: result.message });
        router.refresh();
    });

    const approve = (request: PendingTermEndRequestView) => {
        setApproving(request.memberId);
        startTransition(async () => {
            const result = await approveTermEndRequest(request.memberId, request.requestId);
            setApproving(null);
            if (!result.success) {
                toast.error('Approval not recorded', { description: result.error });
                return;
            }
            toast.success('Approval recorded', { description: result.message });
            router.refresh();
        });
    };

    return (
        <section className="flex flex-col gap-4">
            <div>
                <h2 className="watchlist-title">Committee service</h2>
                <p className="mt-1 text-sm text-gray-400">Current status and the roles you have served in.</p>
            </div>

            <div className="dash-panel flex flex-col gap-5">
                {canRequest && (
                    <div className="flex flex-col items-start gap-3">
                        <div>
                            <h3 className="font-semibold text-gray-100">End your current term</h3>
                            <p className="mt-1 text-sm text-gray-400">{approvalRule(profile.teamRole, profile.department)}</p>
                        </div>
                        {profile.termEndRequest?.status === 'pending' ? (
                            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
                                Your request is awaiting approval. {profile.termEndRequest.approvals.length} approval{profile.termEndRequest.approvals.length === 1 ? '' : 's'} recorded.
                                {profile.termEndRequest.approvals.length > 0 && (
                                    <ul className="mt-2 space-y-1 text-amber-50/80">
                                        {profile.termEndRequest.approvals.map((approval) => (
                                            <li key={approval.id}>{approval.name} · {roleLabel(approval.teamRole)} · {dateLabel(approval.approvedAt)}</li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ) : (
                            <button type="button" className="search-btn" disabled={isPending} onClick={submitRequest}>
                                {isPending ? 'Submitting…' : 'End your term'}
                            </button>
                        )}
                    </div>
                )}

                {isAlumniRole(profile.teamRole) && (
                    <p className="text-sm text-gray-300">Your current membership status is Alumni.</p>
                )}

                {profile.serviceHistory.length > 0 ? (
                    <div>
                        <h3 className="text-sm font-semibold text-gray-300">Previous service</h3>
                        <ol className="mt-3 flex flex-col divide-y divide-gray-700">
                            {profile.serviceHistory.map((entry, index) => (
                                <li key={`${entry.teamRole}-${entry.endedAt ?? entry.termYear ?? index}`} className="py-3 first:pt-0 last:pb-0">
                                    <p className="font-medium text-gray-100">{roleLabel(entry.teamRole)} · {departmentLabel(entry.department)}</p>
                                    <p className="mt-1 text-sm text-gray-400">
                                        {entry.termYear ? `Term ${entry.termYear}` : 'Term year not recorded'} · {dateLabel(entry.startedAt)} to {dateLabel(entry.endedAt)}
                                    </p>
                                    {entry.approvals?.length ? (
                                        <p className="mt-1 text-xs text-gray-500">
                                            Approved by {entry.approvals.map((approval) => `${approval.name} (${roleLabel(approval.teamRole)})`).join(', ')}
                                        </p>
                                    ) : entry.recordedAs === 'historical-migration' ? (
                                        <p className="mt-1 text-xs text-gray-500">Imported from the committee’s historical records.</p>
                                    ) : null}
                                </li>
                            ))}
                        </ol>
                    </div>
                ) : <p className="text-sm text-gray-500">No completed committee terms have been recorded yet.</p>}
            </div>

            {pendingRequests.length > 0 && (
                <div className="dash-panel flex flex-col gap-4">
                    <div>
                        <h3 className="font-semibold text-gray-100">Term-end requests for your approval</h3>
                        <p className="mt-1 text-sm text-gray-400">Your active role qualifies you to approve these requests.</p>
                    </div>
                    <ul className="flex flex-col divide-y divide-gray-700">
                        {pendingRequests.map((request) => (
                            <li key={request.requestId} className="flex flex-col items-start justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                                <div>
                                    <p className="font-medium text-gray-100">{request.memberName} · {roleLabel(request.teamRole)}</p>
                                    <p className="mt-1 text-sm text-gray-400">{departmentLabel(request.department)} · term {request.termYear ?? 'year not recorded'}</p>
                                    <p className="mt-1 text-xs text-gray-500">Requested {dateLabel(request.requestedAt)}</p>
                                    {request.approvals.length > 0 && (
                                        <p className="mt-1 text-xs text-gray-500">
                                            Approved by {request.approvals.map((approval) => `${approval.name} (${roleLabel(approval.teamRole)})`).join(', ')}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    className="search-btn shrink-0"
                                    disabled={isPending || approving === request.memberId}
                                    onClick={() => approve(request)}
                                >
                                    {approving === request.memberId ? 'Approving…' : 'Approve term end'}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
};

export default TermEndWorkflow;
