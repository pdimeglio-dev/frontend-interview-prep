---
sidebar_position: 1
title: "Async Generators & for await...of"
---

# Async Generators & `for await...of`

## Summary

An **async generator** is a function that produces a sequence of values *over time* and
lets the consumer `await` between them. It's the natural shape for a stream — LLM tokens,
SSE events, paginated API pages, file chunks — anything that arrives in pieces.

```ts
//        ▼ note the *  +  async
async function* streamTokens(text, delayMs) {
  for (const word of text.split(" ")) {
    await sleep(delayMs);   // pause between values
    yield word + " ";        // hand one chunk to the consumer
  }
}
```

You consume it with `for await...of`, which `await`s each value as it's produced:

```ts
for await (const chunk of streamTokens("hello world", 20)) {
  process.stdout.write(chunk); // "hello "  …20ms…  "world "
}
```

## The mental model

- `function*` (sync generator) → pull values one at a time with `.next()`; each `yield`
  pauses the function until the consumer asks for more.
- `async function*` → same, but each `.next()` returns a **Promise**, so the producer can
  `await` (timers, fetch, I/O) between `yield`s.
- `for await...of` is just sugar over `await gen.next()` in a loop until `done: true`.

```ts
// for await...of desugars to roughly:
const it = gen[Symbol.asyncIterator]();
while (true) {
  const { value, done } = await it.next();
  if (done) break;
  use(value);
}
```

## Why a generator instead of returning an array?

A function that returns `Promise<string[]>` must compute the **whole** result before the
caller sees anything. A generator yields the **first** chunk immediately and the rest as
they're ready — that's what makes a UI feel responsive (tokens appear as the model writes
them) and what lets the consumer **stop early** (`break` / cancel) without doing all the work.

## Gotchas

- `yield` only works inside a generator function. `array.forEach(async …)` is **not** a
  generator and won't stream — see the [code-reading drills](/docs/drills/code-reading).
- The producer is **lazy**: nothing runs until the consumer pulls the first value. Calling
  `streamTokens(...)` does nothing on its own; the body starts on the first `for await` tick.
- Early `break` (or `return`) from `for await...of` calls the generator's `.return()`, which
  runs its `finally` block — use that to release resources (close a reader, abort a fetch).

## Key Resources

- 📖 [MDN — async generators / `for await...of`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for-await...of)
- 📖 [MDN — `AsyncGenerator`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/AsyncGenerator)

## My Notes

<!-- Write your own notes here -->



## Key Takeaways

<!-- Bullet points you want to remember -->



## Related Exercises

- 🏋️ [11-streaming-chat](http://localhost:3737/exercise/11-streaming-chat) — stream tokens into React state
