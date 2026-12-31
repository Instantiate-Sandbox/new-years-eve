# Physics units in the fireworks canvas
Gravity is expressed per ms^2 (GRAVITY = 3e-8); a value tuned for per-frame/second units was ~600x too strong and made shells streak top-to-bottom.
Why: this caused the "top-to-bottom, too fast" bug in issue #14.
How to apply: keep all motion constants in ms-based units and unit-test with a fake clock; check units first when shells look wrong.
