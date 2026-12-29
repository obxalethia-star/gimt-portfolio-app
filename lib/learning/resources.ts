const EMBEDDABLE_LEARNING_HOSTS = new Set(['app.remix.live']);

export function areLearningEmbedsEnabled() {
  return process.env.LEARNING_EMBEDS_ENABLED !== 'false';
}

/** Returns an inline resource URL only for an explicitly reviewed provider host. */
export function getEmbeddableLearningResource(sourceUrl: string): string | null {
  if (!areLearningEmbedsEnabled()) return null;
  try {
    const url = new URL(sourceUrl);
    if (url.protocol !== 'https:' || !EMBEDDABLE_LEARNING_HOSTS.has(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}
