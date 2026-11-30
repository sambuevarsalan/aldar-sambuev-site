# Conditional hero music autoplay — 2026-11-30

Owner explicitly requested removal of the enable-sound button, automatic music
with the ice when the browser permits, silent transition when blocked, and
branch/PR/checks/merge publication. Risk: high (public runtime/CI).
Public base: 7f9c4ee63de5be952be49016abf556ef25033ec5.
One writer: primary Desktop Codex; independent read-only staged review required.

## Exact release manifest

```json
{
  "allowed_paths": [
    "index.html", "site.css", "site.js", "scripts/check_site.py",
    "tests/hero-autoplay.test.cjs", ".github/workflows/site-checks.yml",
    ".github/change-control/2026-11-30-hero-autoplay.md"
  ],
  "read_only_paths": ["assets/hero-music-intro.m4a"],
  "asset_sha256": {
    "assets/hero-music-intro.m4a": "3bd2aaff865b162d25d3cffe5c4e3c2f79bde57fb9a726bbb8af871a6b7f4bec"
  }
}
```

All other paths are forbidden. Music, photos, video, visual loop timing, season
content, analytics, DNS, Pages settings, packages and services stay unchanged.
No global click/touch/key handler may start or retry music.

## Behavior and acceptance

On the first actual ice playing event, attempt one music start. If rejected,
keep the visual loop running silently and make no further automatic attempt
for this document. No enable-sound button. If successful, reset music at each
visual cycle; expose only an accessible RU/EN stop-sound control. Stopping is
one-way for this document. Hidden/offscreen/pagehide, reduced motion, media
failure or actual buffering stops music without automatic resumption.
Audio loading must not delay/fail the visual opening. Late audio starts seek
to the elapsed cycle time; stale play promises must not re-enable the sound UI.
System reduced motion keeps the original static photo and makes no audio call.

## Guardrail adjustment

Existing safeguards are retained. The validator gains explicit read-only pins
so the unchanged music remains verified without authorizing edits to it.
The workflow points to this exact brief and also runs dependency-free Node
behavior tests for allowed/blocked autoplay, repeats, stop, late completion
and failure paths. Hosted runner, read-only permissions and checkout pin stay.
No prior baseline exception is used; no private harness is published.

## Required checks and delivery

Staged/base-ref scope, sensitive content, whitespace, all local references,
asset pin, JS syntax and Node tests; negative scope/pin cases. Browser desktop
1440×900/mobile390×844: two cycles under permissive and real restrictive autoplay
policy, no click retry after blocked result, stop/offscreen/reduced motion and
failure tests. Then independent staged review, green PR CI, owner-authorized
merge, Pages success, HTTPS hashes and live browser smoke. Rollback by ordinary
PR to 7f9c4ee. Public-use music rights are not newly asserted by this UI change.
