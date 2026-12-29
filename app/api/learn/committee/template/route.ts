import { getSessionUser } from '@/lib/better-auth/session';
import { HANDOVER_TEMPLATE } from '@/lib/learning/handover-template';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new Response('Sign in required', { status: 401 });
  return new Response(HANDOVER_TEMPLATE, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': 'attachment; filename="uj-invest-handover-template.md"',
      'Cache-Control': 'private, no-store',
    },
  });
}
