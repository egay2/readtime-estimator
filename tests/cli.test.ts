import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { runCli } from '../src/cli.ts';

async function fixture(body: string): Promise<{ file: string; dir: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'readtime-'));
  const file = join(dir, 'post.md');
  await writeFile(file, body, 'utf8');
  return { file, dir };
}

test('prints a report for one file', async () => {
  const { file } = await fixture('# Note\n\nA short paragraph with six plain words.\n');
  const result = await runCli([file, '--wpm', '200']);
  assert.equal(result.code, 0);
  assert.match(result.output, /words:\s+8/);
  assert.match(result.output, /\(200 wpm\)/);
});

test('writes jsonl rows when asked', async () => {
  const { file, dir } = await fixture('# Note\n\nA short paragraph with six plain words.\n');
  const jsonl = join(dir, 'reading.jsonl');
  const result = await runCli([file, '--jsonl', jsonl]);
  assert.equal(result.code, 0);
  const row = JSON.parse((await readFile(jsonl, 'utf8')).trim());
  assert.equal(row.file, 'post.md');
  assert.equal(row.words, 8);
  assert.equal(row.wpm, 220);
});

test('rejects a zero wpm value', async () => {
  const { file } = await fixture('plain text');
  const result = await runCli([file, '--wpm', '0']);
  assert.equal(result.code, 2);
  assert.match(result.output, /positive number/);
});

test('help exits cleanly', async () => {
  const result = await runCli(['--help']);
  assert.equal(result.code, 0);
  assert.match(result.output, /usage:/);
});

test('missing file exits with code one', async () => {
  const result = await runCli(['/definitely/not/here.md']);
  assert.equal(result.code, 1);
});
