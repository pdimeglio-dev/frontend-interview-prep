---
sidebar_position: 1
title: "Code-Reading Drills"
---

# Code-Reading Drills

Lovable's screen is **reading code with minimal writing** — predict the output, find the
bug, explain what runs. For each puzzle: cover the answer, read the code, say the result
**and why** out loud, then expand to check.

The first four themes are runnable — confirm your predictions:

```bash
node drills/event-loop.mjs
node drills/closures.mjs
node drills/this.mjs
node drills/async-gotchas.mjs
```

---

## Event loop ordering

> sync → microtasks (Promises) → macrotasks (timers). See
> [event-loop](/docs/module-1/event-loop), [microtask-vs-macrotask](/docs/module-6/microtask-vs-macrotask).

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
console.log("D");
```

<details>
<summary>Answer</summary>

`A, D, C, B`. `A`/`D` are synchronous. `C` is a microtask — the microtask queue fully
drains before any timer. `B` is a macrotask, so it runs last even with a `0ms` delay.
</details>

```js
async function inner() {
  console.log("inner sync");
  await null;
  console.log("after await");
}
console.log("start");
inner();
console.log("after call");
```

<details>
<summary>Answer</summary>

`start, inner sync, after call, after await`. Everything up to the first `await` runs
synchronously; the code after `await null` is scheduled as a microtask, so it runs after
the synchronous `after call`.
</details>

---

## Closures

> A closure captures the **variable**, not a snapshot. See
> [closures](/docs/module-1/closures), [closures-caching](/docs/module-2/closures-caching).

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);
// vs
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);
```

<details>
<summary>Answer</summary>

`var` → `3, 3, 3` (one function-scoped `i` shared by all three closures; loop is done when
timers fire). `let` → `0, 1, 2` (a fresh block-scoped binding per iteration).
</details>

```js
function makeCounter() {
  let count = 0;
  return () => ++count;
}
const a = makeCounter(), b = makeCounter();
console.log(a(), a(), a(), b());
```

<details>
<summary>Answer</summary>

`1 2 3 1`. `a` and `b` each close over their own `count`; `b` is independent of `a`.
</details>

---

## `this`

> `this` is set by the **call site**, not the definition. See [this-keyword](/docs/module-1/this-keyword).

```js
const user = {
  name: "Ada",
  greet() { return `Hi, ${this?.name}`; },
};
const fn = user.greet;
console.log(user.greet(), fn());
```

<details>
<summary>Answer</summary>

`"Hi, Ada" "Hi, undefined"`. `this` is whatever's left of the dot at call time. `fn()` has
no receiver → `this` is `undefined` (strict mode / modules).
</details>

```js
const counter = { count: 0, inc() { this.count++; } };
[1, 2, 3].forEach(counter.inc);
```

<details>
<summary>Answer</summary>

**Throws** `Cannot read properties of undefined (reading 'count')`. `forEach` calls `inc`
as a plain function, so `this` is `undefined`. (Sloppy mode would silently hit the global
and leave `count` at 0.) Fix: `forEach(() => counter.inc())` or `counter.inc.bind(counter)`.
</details>

```js
const obj = {
  val: 42,
  regular() { return [1].map(function () { return this?.val; })[0]; },
  arrow()   { return [1].map(() => this.val)[0]; },
};
console.log(obj.regular(), obj.arrow());
```

<details>
<summary>Answer</summary>

`undefined 42`. The inner `function` gets its own `this` (undefined). The arrow has no own
`this`, so it uses `arrow()`'s `this`, which is `obj`.
</details>

---

## Async gotchas

> See [async-await](/docs/module-6/async-await), [promises](/docs/module-6/promises).

```js
[1, 2, 3].forEach(async (id) => {
  await sleep(0);
  console.log("got", id);
});
console.log("done?");
```

<details>
<summary>Answer</summary>

`done?` prints **first**, then `got 1/2/3`. `forEach` ignores returned promises — it never
awaits them. To actually sequence, use `for (const id of ids) { await ... }`.
</details>

```js
await Promise.all([ok("a", 30), fail(10), ok("c", 30)]);
```

<details>
<summary>Answer</summary>

Rejects with the first error (`boom`) as soon as `fail` rejects — **fail-fast**. The other
promises still run; they're just ignored. Use `Promise.allSettled` to get every result.
</details>

---

## React: effects & referential equality

> Can't run in plain Node — reason through them. See
> [referential-equality](/docs/module-2/referential-equality),
> [useref-vs-usestate](/docs/module-2/useref-vs-usestate).

```jsx
function Search({ filters }) {
  useEffect(() => {
    fetchData(filters);
  }, [filters]); // filters = {} passed inline by the parent each render
}
```

<details>
<summary>Answer</summary>

The effect runs on **every** render. A new object/array literal has a new identity each
render, so `[filters]` always "changes" by `Object.is`. Fix: depend on primitive fields
(`[filters.q, filters.page]`), or `useMemo` the object in the parent.
</details>

```jsx
function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000);
    return () => clearInterval(id);
  }, []); // empty deps
}
```

<details>
<summary>Answer</summary>

Counter sticks at `1`. The effect runs once; its closure captured `count === 0` forever, so
every tick sets `0 + 1`. Fix: functional update `setCount(c => c + 1)` (see
[functional-state-updates](/docs/module-8/functional-state-updates)) — the same lesson as
[11-streaming-chat](http://localhost:3737/exercise/11-streaming-chat).
</details>

```jsx
function List({ items }) {
  return items.map((it) => <Row key={Math.random()} item={it} />);
}
```

<details>
<summary>Answer</summary>

`key={Math.random()}` changes every render, so React remounts every row each render —
destroys local state, kills performance, breaks animations. Keys must be **stable**
identities (`it.id`).
</details>

---

## My Notes

<!-- Jot the ones that tripped you up -->
