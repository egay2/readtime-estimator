import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { DEFAULT_WPM, estimateReading, formatStats } from './estimate.ts';
import { toJsonlRow, writeJsonl } from './jsonl.ts';

export const USAGE = [
  'usage: readtime <file...> [--wpm 220] [--jsonl out.jsonl]',
  '',
  '  --wpm <n>      prose reading speed, default 220',
  '  --jsonl <path> write one json row per file',
  '  -h, --help     print this text',
].join('\n') + '\n';

export interface CliResult {
  code: number;
  output: string;
}

export async function runCli(argv: string[]): Promise<CliResult> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        wpm: { type: 'string', default: String(DEFAULT_WPM) },
        jsonl: { type: 'string' },
        help: { type: 'boolean', short: 'h', default: false },
      },
    });
  } catch (error) {
    return { code: 2, output: `${(error as Error).message}\n${USAGE}` };
  }

  const { values, positionals } = parsed;
  if (values.help) {
    return { code: 0, output: USAGE };
  }
  if (positionals.length === 0) {
    return { code: 2, output: `no input files\n${USAGE}` };
  }

  const wpm = Number(values.wpm);
  if (!Number.isFinite(wpm) || wpm <= 0) {
    return { code: 2, output: `wpm must be a positive number, got ${values.wpm}\n` };
  }

  const blocks: string[] = [];
  const rows: string[] = [];
  for (const file of positionals) {
    let source: string;
    try {
      source = await readFile(file, 'utf8');
    } catch {
      return { code: 1, output: `cannot read ${file}\n` };
    }
    const stats = estimateReading(source, wpm);
    blocks.push(formatStats(file, stats, wpm));
    rows.push(toJsonlRow(basename(file), stats, wpm));
  }

  if (values.jsonl) {
    await writeJsonl(values.jsonl, rows);
  }

  return { code: 0, output: blocks.join('\n') };
}

const isMain = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const result = await runCli(process.argv.slice(2));
  process.stdout.write(result.output);
  process.exitCode = result.code;
}
