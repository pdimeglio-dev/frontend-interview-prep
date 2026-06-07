---
sidebar_position: 2
title: "Streaming into React State (walkthrough)"
---

# Streaming into React State — walkthrough

This is the full walkthrough + reference solution for
[11-streaming-chat](http://localhost:3737/exercise/11-streaming-chat). Try the exercise
first; come here when you're stuck or want to check your reasoning.

## The shape of the problem

Two halves:

1. A **producer** — an [async generator](/docs/module-9/async-generators) that yields text
   chunks over time.
2. A **consumer hook** — drives that generator into React state, appending each chunk.

The whole difficulty is in the consumer: an async loop that lives *longer than a render* and
must not write into state it no longer owns (after cancel, restart, or unmount). This is the
exact same hazard as [race conditions](/docs/module-8/race-conditions) in autocomplete.

## Part 1 — the producer

```ts
function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function* streamTokens(text: string, delayMs = 20) {
  const chunks = text.match(/\S+\s*/g) ?? []; // words, keeping trailing spaces
  for (const chunk of chunks) {
    await sleep(delayMs);
    yield chunk;
  }
}
```

- `\S+\s*` grabs a run of non-spaces plus any trailing whitespace, so re-joining the chunks
  reproduces the original string exactly.
- `await sleep(delayMs)` is what makes it *stream* rather than dump — and it's what fake
  timers drive in the test.

## Part 2 — the consumer hook

```ts
export function useStream() {
  const [text, setText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [done, setDone] = useState(false);
  const generationRef = useRef(0); // ← the key to correctness

  const start = useCallback((factory: () => AsyncIterable<string>) => {
    const myGen = ++generationRef.current; // claim this run
    setText("");
    setDone(false);
    setIsStreaming(true);

    (async () => {
      try {
        for await (const chunk of factory()) {
          if (generationRef.current !== myGen) return; // stale → stop writing
          setText((prev) => prev + chunk);             // functional update
        }
        if (generationRef.current !== myGen) return;
        setIsStreaming(false);
        setDone(true);
      } catch {
        if (generationRef.current !== myGen) return;
        setIsStreaming(false);
      }
    })();
  }, []);

  const cancel = useCallback(() => {
    generationRef.current++;   // invalidate the running loop
    setIsStreaming(false);     // keep text as-is
  }, []);

  useEffect(() => {
    return () => {
      generationRef.current++; // unmount → invalidate any running loop
    };
  }, []);

  return { text, isStreaming, done, start, cancel };
}
```

## Why each piece is there

### The generation counter (`generationRef`)
A `useRef` number, bumped on every `start`, `cancel`, and unmount. The loop captures its
generation (`myGen`) when it starts and checks before every write. The instant the ref
moves on, the loop sees `generationRef.current !== myGen` and returns. This is how one
component instance can have an async loop running from a *previous* `start` and guarantee
it never touches state again. A boolean `cancelled` flag works for cancel/unmount but **not**
for restart (you'd need to flip it back); a monotonically increasing counter handles all
three cases with one mechanism.

### Functional updates (`setText(prev => prev + chunk)`)
Each chunk arrives in its own async tick, in a closure created at `start` time where `text`
was `""`. `setText(text + chunk)` would always append to that stale `""`, so every chunk
overwrites the last and you'd see only the final token. `setText(prev => …)` reads the
latest committed value. See [Functional State Updates](/docs/module-8/functional-state-updates).

### Why a ref, not state, for the generation
Changing the generation must **not** trigger a re-render, and the running loop must read its
*current* value synchronously (not a snapshot from its render). That's the textbook job of a
ref — see [useRef vs useState](/docs/module-2/useref-vs-usestate).

## Common mistakes

| Mistake | Symptom | Fix |
|---|---|---|
| `setText(text + chunk)` | Only the last token shows | Functional updater `prev => prev + chunk` |
| No staleness guard | Cancelled/old stream keeps writing; restart interleaves two answers | Generation ref checked before each write |
| `cancelled` boolean instead of counter | Cancel works, but restart never resumes (flag stuck `true`) | Use an incrementing generation number |
| Tracking generation in state | Extra re-renders; loop reads a stale snapshot | Use `useRef` |
| Forgetting unmount cleanup | "setState on unmounted component" / leaked loop | `useEffect(() => () => { generationRef.current++ }, [])` |
| `factory` results captured once | Restart streams stale content | Call `factory()` fresh inside `start` |

## Stretch goals (talk about these in the interview)

- Swap the manual generator for the real browser primitive: consume a `fetch` response with
  `for await (const chunk of response.body!)` (a `ReadableStream` is async-iterable) and
  decode with `TextDecoder`. Same hook, real network.
- Cancel with an `AbortController` passed into `fetch` so the *network request* stops, not
  just the UI updates — ties into [AbortController](/docs/module-6/abort-controller).

## Related

- 🧩 [Async Generators & for await...of](/docs/module-9/async-generators)
- 🏁 [Race Conditions](/docs/module-8/race-conditions) — the same stale-async hazard
- 🔁 [Functional State Updates](/docs/module-8/functional-state-updates)
