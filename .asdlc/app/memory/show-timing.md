# Show timing
Midnight show is exactly 10 min (`MIDNIGHT_SHOW_MS`), end boundary exclusive, so a 00:10 test preset shows Happy New Year; use 00:05 for the show.
Why: a spec/test mismatch surfaced in issue #2.
How to apply: pick test-clock presets inside phase windows; change the constant if the show length changes.
