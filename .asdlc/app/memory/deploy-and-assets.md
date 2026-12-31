# Deploy and assets
The GitHub App cannot push `.github/workflows/*` (no `workflows` permission).
Why: the Pages workflow push was rejected in issue #2.
How to apply: keep the workflow elsewhere (e.g. `deploy/`) and flag a person to move it under Needs human early.

The worker proxy blocks the brand site and music hosts (403/unreachable).
Why: no real logo/colours or tracks could be fetched in issue #2.
How to apply: use placeholders, make the UI hide itself when assets are missing (`tracks: []`), and list needed assets under Needs human.
