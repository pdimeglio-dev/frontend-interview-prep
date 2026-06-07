// ── Event loop ordering: sync → microtasks (Promises) → macrotasks (timers) ──
// Predict each block's output BEFORE running:  node drills/event-loop.mjs

// ─────────────────────────────────────────────────────────────
// 1) Classic ordering: log vs setTimeout vs Promise.then
// ─────────────────────────────────────────────────────────────
function puzzle1() {
  console.log("── 1 ──");
  console.log("A");
  setTimeout(() => console.log("B"), 0);
  Promise.resolve().then(() => console.log("C"));
  console.log("D");
  // Predict: ?
  // Answer: A, D, C, B
  //   A, D run synchronously. C is a microtask (drained before timers).
  //   B is a macrotask (timer), so it runs last.
}

// ─────────────────────────────────────────────────────────────
// 2) Microtasks always beat already-queued macrotasks
// ─────────────────────────────────────────────────────────────
function puzzle2() {
  setTimeout(() => {
    console.log("── 2 ──");
    console.log("timeout");
    Promise.resolve().then(() => console.log("promise inside timeout"));
    console.log("end of timeout");
    // Predict: ?
    // Answer: timeout, end of timeout, promise inside timeout
    //   The whole timer callback is one macrotask; its body runs sync,
    //   then the microtask queue drains before the next macrotask.
  }, 10);
}

// ─────────────────────────────────────────────────────────────
// 3) await is just .then — what's the order?
// ─────────────────────────────────────────────────────────────
async function puzzle3() {
  // give puzzle 2's timeout time to fire first in the console
  await new Promise((r) => setTimeout(r, 50));
  console.log("── 3 ──");
  console.log("start");
  async function inner() {
    console.log("inner sync");
    await null;            // suspends here; rest is a microtask
    console.log("after await");
  }
  inner();
  console.log("after inner() call");
  // Predict: ?
  // Answer: start, inner sync, after inner() call, after await
  //   Everything up to the first await runs synchronously. The code after
  //   `await null` is scheduled as a microtask, so it runs after the
  //   synchronous "after inner() call".
}

puzzle1();
puzzle2();
puzzle3();
