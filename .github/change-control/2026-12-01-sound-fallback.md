# Speaker fallback after blocked autoplay — 2026-12-01

Owner requested a small speaker icon shown only when autoplay is blocked,
with an independent branch, PR, checks and merge/publication. Risk: high.
Base: c693bec3fce93c561b51b25f38adebeb70c3f3d1. One writer: Desktop Codex.
Independent read-only staged review is required before commit/push.

## Exact release manifest

```json
{
  "allowed_paths": [
    "index.html", "site.css", "site.js", "tests/hero-autoplay.test.cjs",
    ".github/workflows/site-checks.yml",
    ".github/change-control/2026-12-01-sound-fallback.md"
  ],
  "read_only_paths": ["assets/hero-music-intro.m4a"],
  "asset_sha256": {
    "assets/hero-music-intro.m4a": "3bd2aaff865b162d25d3cffe5c4e3c2f79bde57fb9a726bbb8af871a6b7f4bec"
  }
}
```

All other files are forbidden. Music/video/photos, animation timing, other
sections, analytics, DNS, Pages settings, packages and services stay unchanged.

## Behavior and acceptance

Keep conditional autoplay. Only a NotAllowedError exposes a small native
speaker button, with a 44px touch target, SVG, focus and translated accessible
name. No generic click/touch/key listeners start music. The icon itself calls
same audio.play synchronously within its click gesture; success restarts the
ice reveal from the beginning with music. Pending/stale requests cannot revive
sound after hidden/offscreen/pagehide. Initial loading is allowed to finish.
After success the fallback hides and existing stop-only control is available.
Explicit stop remains silent, with no unsolicited enable icon. Returning to a
blocked-but-not-yet-enabled hero may show the icon again, without auto retry.
404/decode/other errors and reduced motion do not offer a misleading speaker.
A second NotAllowedError leaves an explicit retry available, without auto retry.

## Checks and release

Dependency-free Node tests and existing scope/sensitive/whitespace/pin validator
remain in CI. Workflow changes only the exact brief path. Permissions, runner,
checkout pin and validator stay unchanged; no safeguard is removed.
Verify actual installed Chrome/Yandex fresh profiles without autoplay overrides:
first native rejection must precede evaluate/interaction, then actual icon click
must be trusted and audio clocks must advance. Desktop/mobile screenshots,
keyboard/RU–EN, repeat/stop, media errors, reduced motion and pending cancellation.
Also check permissive path hides the fallback. API clock results are not a claim
of speaker listening or native Safari verification. Then staged review, green PR
CI, authorized merge, Pages, HTTPS hashes and live smoke; private archive follows.
Rollback by ordinary PR to c693bec. No new music license is asserted.
