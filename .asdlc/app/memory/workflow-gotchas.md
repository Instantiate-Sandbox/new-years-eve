# Workflow gotchas

- qa.md "Resolutions" section kept getting deleted from the working tree between phases.
  Why: it was restored from git three times (spec, plan phases) in issue 5.
  How to apply: at the start of each phase run `git status`; if qa.md shows unexpected deletions, `git checkout` it before work.

- Visual, audio and performance checks cannot run in the worker (no browser or audio).
  Why: issue 5 shipped with these still open under "Needs human".
  How to apply: for visual/audio features, plan a human check list in the PR and keep the logic unit-testable (jsdom, jest-axe).

- Spec items can be dropped during implement (e.g. firework launch streak).
  Why: only noted in progress.md, easy to lose.
  How to apply: record every unbuilt spec item in progress.md and the PR description.
