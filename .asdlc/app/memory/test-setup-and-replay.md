# Test setup and replay gotchas

`src/test/setup.ts` marks the session as already replayed before each test, so existing suites don't trigger the visit replay. Replay tests must reset that flag.
Why: the replay gates the site on every visit; without the default, every older suite would break.
How to apply: in new tests that touch replay, reset the session flag first. In all other tests, leave the default.

# Test panel clicks must not skip replay

`ReplayHint` ignores events from inside `.testmode`.
Why: the test panel's "Replay fireworks" button would otherwise skip the replay it starts.
How to apply: put any new test-panel control under `.testmode`, and keep that exclusion when you change skip handling.

# No browser or CPU checks in workers

Why: headless browsers aren't available, so the 8x stepping CPU cost and the fade or 90% background look were never checked.
How to apply: for animation or perf work, write the check under "Needs human" in progress.md and rely on jsdom unit tests.
