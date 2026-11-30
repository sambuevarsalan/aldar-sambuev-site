# Hero music release — 2026-11-30

Owner requested the selected first musical preview on the existing website,
with branch, PR, checks and merge. This authorizes this bounded public release.
Risk: high (public runtime and initial carrier-local checks).
Writer: primary Desktop Codex. Independent staged review required before push.

## Exact release manifest

```json
{
  "allowed_paths": [
    "index.html", "site.css", "site.js", "assets/hero-music-intro.m4a",
    "AGENTS.md", "scripts/check_site.py", ".github/workflows/site-checks.yml",
    ".github/change-control/2026-11-30-hero-music.md"
  ],
  "asset_sha256": {
    "assets/hero-music-intro.m4a": "3bd2aaff865b162d25d3cffe5c4e3c2f79bde57fb9a726bbb8af871a6b7f4bec"
  }
}
```

Everything else is forbidden. No source recordings, new runtime dependencies,
DNS, analytics, photos, season content or Pages setting changes.

## Behavior and acceptance

The existing ice/silhouette/photo loop stays silent by default. A keyboard-
accessible RU/EN sound button starts the selected 11.24-second Harry Styles
Sign of the Times intro and restarts the visual transition from the beginning.
One audio element resets on each real ice playback cycle. Explicit off,
hidden page, leaving the hero, reduced motion or failure stops audio; returning
does not enable it. Source recording and alternate music are excluded.
Song identification/credit does not establish a public-use music license.

## Guardrail addition

The carrier had no local checks. This release adds a small standalone baseline
and PR/main CI rather than reusing an exhausted one-release exception or
copying the private repository harness. It checks exact staged and cumulative
base-ref scope, sensitive paths/content, whitespace, JS syntax, local resource
links and selected asset SHA. No existing safeguards are removed. Negative
scope/secret/asset cases and both execution modes must be tested locally.
CI runs only on GitHub-hosted machines with read-only permission; no packages
are installed. It is not a claim of branch protection or legal clearance.

## Required verification and delivery

- FFprobe/audio fidelity against the chosen first WAV.
- Desktop/mobile two visual/music cycles, default silence, keyboard and RU/EN,
  offscreen/hidden stop, reduced motion, failed play and missing audio.
- Staged local checks, cumulative candidate check and independent staged review.
- Green PR Site checks, explicit owner-authorized merge, successful Pages build,
  live HTTPS hashes/MIME and browser smoke of the released commit.
- Rollback: ordinary PR reverting this release to public base 9a677d7.
