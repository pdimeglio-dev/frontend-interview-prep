// ── `this`: determined by the CALL SITE, not where the function is defined ──
// Predict each block's output BEFORE running:  node drills/this.mjs

// ─────────────────────────────────────────────────────────────
// 1) Method vs detached method
// ─────────────────────────────────────────────────────────────
function puzzle1() {
  console.log("── 1 (detached method) ──");
  const user = {
    name: "Ada",
    greet() {
      return `Hi, ${this?.name}`;
    },
  };
  const fn = user.greet; // detached — no object on the left at call time
  console.log(user.greet()); // called as a method
  console.log(fn());         // called as a plain function
  // Predict: ?
  // Answer: "Hi, Ada"  then  "Hi, undefined"
  //   `this` is whatever is left of the dot at the CALL. `fn()` has no
  //   receiver, so `this` is undefined (strict mode / modules).
}

// ─────────────────────────────────────────────────────────────
// 2) Passing a method as a callback (the React footgun)
// ─────────────────────────────────────────────────────────────
function puzzle2() {
  console.log("── 2 (method as callback) ──");
  const counter = {
    count: 0,
    inc() {
      this.count++;
    },
  };
  try {
    [1, 2, 3].forEach(counter.inc); // passed by reference — receiver lost
    console.log(counter.count);
  } catch (e) {
    console.log("threw:", e.message);
  }
  // Predict: ?
  // Answer: threw: Cannot read properties of undefined (reading 'count')
  //   forEach calls `inc` as a plain function, so `this` is undefined (strict
  //   mode / ESM) and `this.count` throws. In sloppy mode `this` would be the
  //   global object and counter.count would silently stay 0 — either way the
  //   receiver is lost. Fix: forEach(() => counter.inc()) or counter.inc.bind(counter).
}

// ─────────────────────────────────────────────────────────────
// 3) Arrow functions capture `this` lexically
// ─────────────────────────────────────────────────────────────
function puzzle3() {
  console.log("── 3 (arrow vs function) ──");
  const obj = {
    val: 42,
    regular() {
      return [1].map(function () {
        return this?.val;
      })[0];
    },
    arrow() {
      return [1].map(() => this.val)[0]; // arrow keeps `this` from `arrow()`
    },
  };
  console.log(obj.regular());
  console.log(obj.arrow());
  // Predict: ?
  // Answer: undefined  then  42
  //   The inner `function` gets its own `this` (undefined). The arrow has no
  //   own `this`, so it uses `arrow`'s `this`, which is `obj`.
}

// ─────────────────────────────────────────────────────────────
// 4) bind / call fix the receiver
// ─────────────────────────────────────────────────────────────
function puzzle4() {
  console.log("── 4 (bind / call) ──");
  function whoAmI() {
    return this.label;
  }
  const bound = whoAmI.bind({ label: "bound" });
  console.log(bound());
  console.log(whoAmI.call({ label: "called" }));
  // Predict: ?
  // Answer: "bound" then "called"
  //   bind returns a new fn with `this` locked in; call invokes immediately
  //   with the given `this`.
}

puzzle1();
puzzle2();
puzzle3();
puzzle4();
