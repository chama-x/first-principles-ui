# Verifier output formats

`scripts/verify.mjs` has three output formats. Agents get the compact one by default.

| Format | When | Choose with |
| --- | --- | --- |
| `agent` | default when stdout is **not** a TTY (agents, pipes, CI logs) | `--format agent` |
| `human` | default on an interactive terminal | `--format human` |
| `json` | machine parsing, schema `fpui-verify/1` | `--json` or `--format json` (`--pretty` to indent) |

## `agent` format

Line-oriented, one fact per line, nothing repeated. Same findings as the JSON, roughly 60% fewer bytes than the v2.0 human output and 85% fewer than the v2.0 pretty JSON on the benchmark pages.

```
fpui FAIL page.html | 9E 0W | 7/56 laws failing | 8 groups | vp dsm
[E] tabular-nums (2) need Numeric <td> cells: tabular-nums and text-align: right | fix: td.num { font-variant-numeric: tabular-nums; text-align: right; }
  tabular-nums#5eb7 table > tbody > tr:nth-of-type(*) > td:nth-of-type(*) "1,240.00" = numeric column 5: proportional figures @dsm x2
[W] alignment-rails (1) need <= 4 rails ~heuristic | fix: …
  alignment-rails#1a2b main = 6 left rails @d
next: fix, then re-run with --changed --only tabular-nums,alignment-rails
```

- **Line 1** is always the verdict: `PASS`/`FAIL`, error and warning counts, laws failing out of laws checked, violation groups, viewports (`d` desktop, `s` split, `m` mobile).
- **Law lines** `[E]`/`[W] <law> (<count>) need <threshold> | fix: <fix>`. `~heuristic` marks laws that judge *what* to measure; check those before rewriting good UI, and use the law's escape hatch (`--explain <law>`) when the design is intentional.
- **Group lines** (indented): `<id> <selector> "<text>" = <measured> @<viewports> x<count>`. Repeated siblings (`li:nth-of-type(1..n)`) collapse into one group with `(*)`. A group's own `| fix:` or `(need …)` appears only when it differs from the law line.
- **Group ids** (`law#hhhh`) are stable across runs for the same selector pattern, so they can be diffed and cited.
- `--max-violations N` (alias `--budget`, default 30, `0` = all) caps the group lines; the rest is summarised as `+N more groups hidden`.
- `! <law>@<vp>: <error>` lines report a law that crashed on this page; the other laws still ran.

A line starting `? hatch` means an escape-hatch attribute exempts most of the page (e.g. `data-mode="showcase"` on `<body>`); it does not change the verdict, but scope the attribute to the element that needs it.

## The fix loop: `--changed`

Every run stores its group ids per target (in `$FPUI_CACHE_DIR`, default the OS temp dir). With `--changed`, line 1 adds `delta: X fixed, Y new, Z still`, then:

```
fixed: tabular-nums#5eb7
still: alignment-rails#1a2b
  bouma-crowding#9064 … = 10.0px between adjacent cell text @s      ← only NEW groups get detail lines
```

Only laws checked in this run are compared, so `--changed --only layout` never reports a skipped law as fixed.

## `json` format (`fpui-verify/1`)

```json
{
  "schema": "fpui-verify/1", "target": "…", "url": "…", "status": "fail",
  "viewports": ["desktop", "split", "mobile"],
  "summary": { "errors": 9, "warnings": 0, "lawsChecked": 56, "lawsViolated": ["…"], "groups": 8 },
  "laws": [{ "law": "tabular-nums", "ruleId": "…", "name": "…", "severity": "error", "mode": "verified",
             "category": "…", "threshold": "…", "fix": "…", "docs": "…", "count": 2 }],
  "violations": [{ "id": "tabular-nums#5eb7", "law": "tabular-nums", "selector": "…", "text": "…",
                   "measured": "…", "viewports": ["desktop"] }],
  "checkErrors": [],
  "delta": { "fixed": [], "added": [], "remaining": [] }
}
```

Law metadata appears once in `laws[]`. A violation carries `threshold` or `fix` only when it differs from its law's value. `delta` is present only with `--changed` and a previous run. Several targets print an array.

## Other commands

- `--explain <law>[,<law>]`: threshold, basis, rationale, escape hatch and docs for one law, without rendering anything.
- `--list`: every law with mode, severity, category, basis and threshold (`--json` for the manifest).
