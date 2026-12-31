# Testing limits in the worker

Fact: Real phone/tablet/desktop checks (iOS audio, GPU limits) can't run in the worker (no browser); jsdom covers logic and event wiring only.
Why: Issue 7 shipped with these listed under Needs human.
How to apply: Drive time with the simulated test clock (1x-8x, `getNow`), never wall `performance.now()`; list device checks under Needs human.
