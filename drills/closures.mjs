// ── Closures: what variable does each function actually capture? ──
// Predict each block's output BEFORE running:  node drills/closures.mjs

// ─────────────────────────────────────────────────────────────
// 1) The interview classic: var in a loop with setTimeout
// ─────────────────────────────────────────────────────────────
function puzzle1() {
  console.log("── 1 (var) ──");
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0);
  }
  // Predict: ?
  // Answer: 3, 3, 3
  //   `var` is function-scoped — all three closures share ONE `i`.
  //   By the time the timers fire, the loop finished and i === 3.
}

// ─────────────────────────────────────────────────────────────
// 2) Same loop, one keyword changed
// ─────────────────────────────────────────────────────────────
function puzzle2() {
  setTimeout(() => {
    console.log("── 2 (let) ──");
    for (let i = 0; i < 3; i++) {
      setTimeout(() => console.log(i), 0);
    }
    // Predict: ?
    // Answer: 0, 1, 2
    //   `let` is block-scoped — each iteration gets a FRESH binding of `i`,
    //   so each closure captures its own value.
  }, 20);
}

// ─────────────────────────────────────────────────────────────
// 3) Counter factory: independent state per closure
// ─────────────────────────────────────────────────────────────
function puzzle3() {
  setTimeout(() => {
    console.log("── 3 (counter factory) ──");
    function makeCounter() {
      let count = 0;
      return () => ++count;
    }
    const a = makeCounter();
    const b = makeCounter();
    console.log(a(), a(), a(), b());
    // Predict: ?
    // Answer: 1 2 3 1
    //   `a` and `b` each close over their OWN `count`. b is independent of a.
  }, 40);
}

// ─────────────────────────────────────────────────────────────
// 4) Capturing the variable, not the value
// ─────────────────────────────────────────────────────────────
function puzzle4() {
  setTimeout(() => {
    console.log("── 4 (capture by reference) ──");
    let value = "first";
    const read = () => value;     // captures the variable, not the snapshot
    value = "second";
    console.log(read());
    // Predict: ?
    // Answer: second
    //   The closure holds a reference to the binding; it reads whatever
    //   `value` is AT CALL TIME, not when the closure was created.
  }, 60);
}

puzzle1();
puzzle2();
puzzle3();
puzzle4();
