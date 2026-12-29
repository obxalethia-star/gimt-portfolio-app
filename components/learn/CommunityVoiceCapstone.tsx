import Link from 'next/link';
import { ArrowRight, LockKeyhole } from 'lucide-react';

export default function CommunityVoiceCapstone({ completed, total }: { completed: number; total: number }) {
  const ready = total > 0 && completed >= total;

  return (
    <section className="learn-capstone-card" aria-labelledby="community-voice-capstone-title">
      <div>
        <span className="learn-capstone-card-status">{ready ? 'AI AGENTS / CAPSTONE RECOMMENDED' : 'AI AGENTS / CAPSTONE PROJECT'}</span>
        <h2 id="community-voice-capstone-title">Community Voice: a RAG capstone</h2>
        <p>{ready
          ? 'You have completed the AI Agents learning blocks. Apply that knowledge to Community Voice, an end-to-end project using retrieval-augmented generation and human-reviewed agent workflows.'
          : `Complete the AI Agents learning blocks to receive the Community Voice capstone recommendation. Progress: ${completed} of ${total}.`}</p>
      </div>
      {ready ? <Link href="/learn/agents/community-voice">Open the project guide <ArrowRight size={15}/></Link> : <span className="learn-capstone-card-status"><LockKeyhole size={13}/> Recommended after completion</span>}
    </section>
  );
}
