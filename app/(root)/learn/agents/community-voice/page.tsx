import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, BrainCircuit } from 'lucide-react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/better-auth/session';
import { areLearningEmbedsEnabled } from '@/lib/learning/resources';

export const metadata: Metadata = { title: 'Community Voice RAG Capstone | UJ Invest Learn' };

export default async function CommunityVoiceCapstonePage() {
  const user = await getSessionUser();
  if (!user) redirect('/sign-in');
  const embedsEnabled = areLearningEmbedsEnabled();

  return (
    <div className="learn-page learn-interior-page">
      <section className="learn-track-hero">
        <div>
          <span className="site-eyebrow">AI AGENTS / CAPSTONE PROJECT</span>
          <h1>Community Voice</h1>
          <p>Build an agent-assisted civic reporting workflow that uses retrieval-augmented generation to ground service triage and draft replies in source documents, with a person reviewing consequential decisions.</p>
        </div>
        <Link className="learn-outline-action" href="/learn/agents"><ArrowLeft size={15}/> Back to AI Agents</Link>
      </section>

      <div className="learn-community-voice-note"><BrainCircuit size={17}/><p><strong>Separate capstone case study.</strong> Community Voice is for practising agentic AI and RAG after the AI Agents learning blocks. It is distinct from the UJ Invest × Roostoo Finance Futures Hackathon. The tutorial’s municipal policy examples are fictional training samples, not real service rules.</p></div>

      <section className="learn-section-header">
        <div><span className="site-eyebrow">FROM PROJECT SETUP THROUGH TRACING & EVALUATION</span><h2>Follow the complete project walkthrough.</h2></div>
        <a className="learn-outline-action" href="https://agentic-ai-uj.vercel.app/" target="_blank" rel="noreferrer">Open course site <ArrowUpRight size={14}/></a>
      </section>

      {embedsEnabled ? (
        <iframe
          className="learn-community-voice-frame"
          src="https://agentic-ai-uj.vercel.app/"
          title="Agentic AI course: Community Voice capstone walkthrough"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <p className="learn-community-voice-note">The in-app course view is temporarily turned off. Your learning progress remains saved; open the course site in a new tab when you are ready.</p>
      )}
    </div>
  );
}
