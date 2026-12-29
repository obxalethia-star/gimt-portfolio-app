'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { FLASHCARDS } from '@/lib/learning/content';

export default function FlashcardDeck() {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const card = FLASHCARDS[index];
  const move = (delta: number) => { setIndex((current) => (current + delta + FLASHCARDS.length) % FLASHCARDS.length); setShowAnswer(false); };
  return <section className="learn-flashcards" aria-label="Flashcard review">
    <div className="learn-flashcard-heading"><span className="site-eyebrow">ACTIVE RECALL / FLASHCARDS</span><span>{String(index + 1).padStart(2, '0')} / {String(FLASHCARDS.length).padStart(2, '0')}</span></div>
    <button className="learn-flashcard" type="button" onClick={() => setShowAnswer((visible) => !visible)} aria-live="polite"><span>{showAnswer ? 'ANSWER' : 'PROMPT'}</span><strong>{showAnswer ? card.answer : card.question}</strong><em>{showAnswer ? 'Tap to see the prompt' : 'Tap to reveal the answer'}</em></button>
    <div className="learn-flashcard-controls"><button type="button" onClick={() => move(-1)} aria-label="Previous flashcard"><ArrowLeft size={16}/> Previous</button><button type="button" onClick={() => setShowAnswer((visible) => !visible)}><RotateCcw size={14}/> Flip</button><button type="button" onClick={() => move(1)}>Next <ArrowRight size={16}/></button></div>
  </section>;
}
