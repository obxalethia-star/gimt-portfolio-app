import 'server-only';
import { LearningTutorUsage } from '@/database/models/learning-tutor-usage.model';

export const LEARNING_TUTOR_LIMITS = {
  promptCharacters: 3000,
  outputTokens: 700,
  requestsPerHour: 10,
  requestTimeoutMs: 20_000,
  webResults: 3,
} as const;

export async function claimLearningTutorRequest(userId: string, now = new Date()) {
  const bucketStart = new Date(now);
  bucketStart.setUTCMinutes(0, 0, 0);
  const filter = { userId, bucketStart, requestCount: { $lt: LEARNING_TUTOR_LIMITS.requestsPerHour } };
  const update = { $inc: { requestCount: 1 } };

  const existing = await LearningTutorUsage.findOneAndUpdate(filter, update, { new: true });
  if (existing) return { allowed: true, resetAt: new Date(bucketStart.getTime() + 60 * 60 * 1000) };

  try {
    await LearningTutorUsage.create({
      userId,
      bucketStart,
      requestCount: 1,
      expiresAt: new Date(bucketStart.getTime() + 48 * 60 * 60 * 1000),
    });
    return { allowed: true, resetAt: new Date(bucketStart.getTime() + 60 * 60 * 1000) };
  } catch (error) {
    if ((error as { code?: number })?.code !== 11000) throw error;
    const retry = await LearningTutorUsage.findOneAndUpdate(filter, update, { new: true });
    return retry
      ? { allowed: true, resetAt: new Date(bucketStart.getTime() + 60 * 60 * 1000) }
      : { allowed: false, resetAt: new Date(bucketStart.getTime() + 60 * 60 * 1000) };
  }
}
