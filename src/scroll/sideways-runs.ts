/**
 * Blocks that run down the page on a sideways page too, between its sideways runs (ADR-0021):
 * - the timeline, whose design moves down the page, its year rolling on as its milestones pass;
 * - long text, which reads down a column of any length.
 */
export const RUNS_DOWN: ReadonlySet<string> = new Set(['timeline', 'richText'])

export type Run<T> = { sideways: boolean; blocks: T[] }

/** A sideways page's blocks in order, as runs: sideways ones, and the blocks that run down. */
export function sidewaysRuns<T extends { blockType: string }>(blocks: readonly T[]): Run<T>[] {
  const runs: Run<T>[] = []
  for (const block of blocks) {
    const sideways = !RUNS_DOWN.has(block.blockType)
    const last = runs.at(-1)
    if (last?.sideways === sideways) last.blocks.push(block)
    else runs.push({ sideways, blocks: [block] })
  }
  return runs
}
