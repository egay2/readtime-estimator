import { writeFile } from 'node:fs/promises';

import type { ReadingStats } from './estimate.ts';

export interface JsonlRow {
  file: string;
  words: number;
  code_lines: number;
  images: number;
  seconds: number;
  wpm: number;
}

export function toRow(file: string, stats: ReadingStats, wpm: number): JsonlRow {
  return {
    file,
    words: stats.words,
    code_lines: stats.codeLines,
    images: stats.images,
    seconds: stats.seconds,
    wpm,
  };
}

export function toJsonlRow(file: string, stats: ReadingStats, wpm: number): string {
  return JSON.stringify(toRow(file, stats, wpm)) + '\n';
}

/** Rows are newline delimited so the file can be streamed or appended to. */
export async function writeJsonl(path: string, rows: string[]): Promise<void> {
  await writeFile(path, rows.join(''), 'utf8');
}
