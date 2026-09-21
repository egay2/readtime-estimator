# readtime-estimator

A small command line tool that estimates how long a Markdown file takes to read. Word counts skip fenced code, inline code and link targets; code lines and images get a fixed time budget on top of the prose.

## Quick start

```sh
git clone https://github.com/egay2/readtime-estimator
cd readtime-estimator
node --experimental-strip-types src/cli.ts post.md --wpm 220
```

Realistic output:

```
$ node --experimental-strip-types src/cli.ts post.md --wpm 220
post.md
  words:      812
  code lines: 34
  images:     3
  reading:    4m 12s (220 wpm)
```

## How it works

1. Fenced blocks are removed first, and the remaining non-empty code lines are recorded.
2. Links keep their label text; images are counted separately and dropped from the word stream.
3. Prose words are divided by the requested words-per-minute value.
4. Code lines add 1.5s each, images add 12s each, and the total is rounded to the nearest second.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `--wpm <n>` | `220` | Prose reading speed in words per minute |
| `--jsonl <path>` | none | Write one JSON object per input file to `path` |
| `-h`, `--help` | none | Print usage and exit |

Exit codes: `0` success, `1` unreadable input, `2` bad arguments. Several paths can be passed at once and produce one block per file.

## JSONL output

`--jsonl` writes one line per file so results can be piped into another tool:

```sh
node --experimental-strip-types src/cli.ts posts/*.md --jsonl reading.jsonl
head -n 1 reading.jsonl
```

```json
{"file":"post.md","words":812,"code_lines":34,"images":3,"seconds":252,"wpm":220}
```

## Project layout

```
src/estimate.ts   word, code and image counting plus duration formatting
src/jsonl.ts      row builder for the JSONL export
src/cli.ts        argument parsing, file reading and exit codes
tests/            node:test suites for the estimator and the CLI
```

## Development and tests

```sh
node --test --experimental-strip-types tests/
```

Only Node 22 built-ins are used, so there is nothing to install.

## Limitations

The estimate is a heuristic. Tables, footnotes and very long URLs are counted as ordinary words, and the per-image budget is a fixed guess rather than a measurement.
