'use client';

import { startTransition, useEffect } from 'react';
import { recordLearningLessonOpened } from '@/app/(root)/learn/actions';

export default function LearningOpenTracker({ lessonId }: { lessonId: string }) {
  useEffect(() => {
    startTransition(async () => {
      await recordLearningLessonOpened(lessonId);
    });
  }, [lessonId]);

  return null;
}
