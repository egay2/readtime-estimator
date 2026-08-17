export interface ReadingStats {
  words: number;
  codeLines: number;
  images: number;
  seconds: number;
}

export const DEFAULT_WPM = 220;
const IMAGE_SECONDS = 12;
const CODE_LINE_SECONDS = 1.5;

/** Pull fenced code out of the prose so it is not counted as words. */
export function stripCodeFences(markdown: string): { text: string; codeLines: number } {
  let codeLines = 0;
  const text = markdown.replace(/```[^\n]*\n([\s\S]*?)```/g, (_match, body: string) => {
    codeLines += body.split('\n').filter((line) => line.trim().length > 0).length;
    return ' ';
  });
  return { text, codeLines };
}

export function countImages(markdown: string): number {
  const matches = markdown.match(/!\[[^\]]*\]\([^)]*\)/g);
  return matches ? matches.length : 0;
}

/** Markdown noise (headings, emphasis, link targets, image targets) is dropped. */
export function countWords(text: string): number {
  const cleaned = text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|]/g, ' ')
    .replace(/\s+/g, ' ');
  return cleaned
    .split(' ')
    .filter((token) => /[A-Za-z0-9]/.test(token))
    .length;
}

export function estimateReading(markdown: string, wpm: number = DEFAULT_WPM): ReadingStats {
  const { text, codeLines } = stripCodeFences(markdown);
  const words = countWords(text);
  const images = countImages(markdown);
  const proseSeconds = (words / wpm) * 60;
  const seconds = Math.round(proseSeconds + codeLines * CODE_LINE_SECONDS + images * IMAGE_SECONDS);
  return { words, codeLines, images, seconds };
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes === 0) return `${rest}s`;
  return `${minutes}m ${rest}s`;
}

export function formatStats(file: string, stats: ReadingStats, wpm: number): string {
  const lines = [
    file,
    `  words:      ${stats.words}`,
    `  code lines: ${stats.codeLines}`,
    `  images:     ${stats.images}`,
    `  reading:    ${formatDuration(stats.seconds)} (${wpm} wpm)`,
  ];
  return lines.join('\n') + '\n';
}
