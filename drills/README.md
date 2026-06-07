# Code-Reading Drills

Lovable's coding screen is **reading code with minimal writing** — predict the output,
find the bug, explain what runs. These drills train exactly that.

## How to use

For each numbered puzzle: **cover the output, read the code, say the answer out loud and
*why*** (that's what's scored), then run the file to check.

```bash
node drills/event-loop.mjs
node drills/closures.mjs
node drills/this.mjs
node drills/async-gotchas.mjs
```

Each file prints `── n ──` separators so you can match output to puzzle number.
The expected answers (with explanations) are also in the
[Code-Reading Drills note](http://localhost:3000/docs/drills/code-reading), with
React-specific puzzles that can't run in plain Node.

## Themes

| File | Concepts | Notes |
|---|---|---|
| `event-loop.mjs` | sync vs microtask vs macrotask ordering | module-1/event-loop, module-6/microtask-vs-macrotask |
| `closures.mjs` | `var`/`let` in loops, captured variables, counters | module-1/closures, module-2/closures-caching |
| `this.mjs` | call-site `this`, methods as callbacks, arrow vs function, bind | module-1/this-keyword |
| `async-gotchas.mjs` | `await` in `forEach`, sequential vs parallel, rejection handling | module-6/async-await, module-6/promises |
