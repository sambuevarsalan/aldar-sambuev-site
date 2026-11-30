# Static site release rules

This repository is the public GitHub Pages carrier of aldarsambuev.ru.
An archived copy also lives in the separate private project. Run the commands
below only in this public carrier checkout; that archive is not an installed
private-root baseline. Only public site assets and release checks belong here. Do not add source
recordings, credentials, private contacts, legal correspondence or experiment
folders. Do not change DNS, analytics, dependencies or Pages settings as part
of a media release.

Before changes, define exact allowed paths, non-goals, acceptance, verification
and owner authority in a dated `.github/change-control/` brief. One writer owns
the change. Public/runtime changes require independent read-only staged review.
Owner approval for merge/public deployment must name that action; a review
alone does not authorize publication. Preserve unrelated edits.

Before commit, run `git diff --cached --check` and
`python3 scripts/check_site.py --staged --brief <release-brief>`.
Before ordinary push, fetch the intended base and check the full candidate:
`python3 scripts/check_site.py --base origin/main --head HEAD --brief <release-brief>`.
Use a branch and PR; do not force push or bypass checks. On red CI, make only
the corrective change until green. Update the workflow's explicit brief path
when a new release contract is introduced, and include it in that scope.
Verify Pages deployment and live asset hashes after merge.

## Carrier-local baseline

Protected surfaces: this file, `scripts/check_site.py`,
`.github/workflows/site-checks.yml`, and each release scope manifest. Changes
require explicit scope, rationale and independent staged review; never remove
or weaken a check silently. The checks cover exact candidate scope, obvious
credential/private paths, whitespace, local HTML resources, JS syntax and
selected audio identity. They do not verify music rights, browser appearance,
all security risks or install the separate private repository's harness.
CI runs on GitHub-hosted machines with read-only contents permission and no
secrets. Repository branch protection is separate; its presence is not implied.
