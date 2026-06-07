// ── Async gotchas: ordering, await-in-loops, parallel vs sequential ──
// Predict each block's output BEFORE running:  node drills/async-gotchas.mjs

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ─────────────────────────────────────────────────────────────
// 1) await inside forEach does NOT wait
// ─────────────────────────────────────────────────────────────
async function puzzle1() {
  console.log("── 1 (await in forEach) ──");
  const ids = [1, 2, 3];
  ids.forEach(async (id) => {
    await sleep(0);
    console.log("forEach got", id);
  });
  console.log("forEach: done?");
  // Predict: ?
  // Answer: "forEach: done?" prints FIRST, then forEach got 1/2/3.
  //   forEach ignores the returned promises — it does not await them, so the
  //   line after the loop runs before any async callback resolves.
  //   Fix: use `for (const id of ids) { await ... }` to actually sequence.
  await sleep(10);
}

// ─────────────────────────────────────────────────────────────
// 2) Sequential vs parallel timing
// ─────────────────────────────────────────────────────────────
async function puzzle2() {
  console.log("── 2 (sequential vs parallel) ──");
  const task = (label, ms) =>
    sleep(ms).then(() => {
      console.log("  resolved", label);
      return label;
    });

  // Sequential: each await blocks the next — total ≈ 30ms
  console.log("sequential:");
  await task("a", 10);
  await task("b", 10);
  await task("c", 10);

  // Parallel: all start at once — total ≈ 10ms
  console.log("parallel:");
  await Promise.all([task("x", 10), task("y", 10), task("z", 10)]);
  // Predict the ORDER of resolved logs and which group is faster.
  // Answer: sequential resolves a, b, c (each 10ms apart). Parallel fires
  //   x, y, z almost together. Same work, parallel is ~3x faster here.
}

// ─────────────────────────────────────────────────────────────
// 3) Promise.all rejects fast; the others still ran
// ─────────────────────────────────────────────────────────────
async function puzzle3() {
  console.log("── 3 (Promise.all rejection) ──");
  const ok = (v, ms) => sleep(ms).then(() => v);
  const fail = (ms) => sleep(ms).then(() => Promise.reject(new Error("boom")));
  try {
    const r = await Promise.all([ok("a", 30), fail(10), ok("c", 30)]);
    console.log("got", r);
  } catch (e) {
    console.log("caught:", e.message);
  }
  // Predict: ?
  // Answer: "caught: boom"
  //   Promise.all rejects as soon as ANY input rejects (fail-fast), with that
  //   error. The other promises aren't cancelled — they just get ignored.
  //   Use Promise.allSettled if you want every result regardless.
}

await puzzle1();
await puzzle2();
await puzzle3();
