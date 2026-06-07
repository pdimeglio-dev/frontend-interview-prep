# Streaming Chat (LLM-style token streaming)

> **Module 9** · Async Generators + React State

## Problem

Build the core of an LLM chat UI: a **producer** that yields text chunks over time,
and a **React hook** that appends those chunks to state so the answer "types itself out"
on screen — exactly what you see when a model streams a response.

This is the union of two things Lovable cares about: their product *is* streamed LLM
output, and the interview tests "fetch async data and update complex local state."

## Part 1 — `streamTokens` (the producer)

An **async generator** that yields `text` one chunk at a time (word by word, keeping the
trailing space) with `delayMs` between chunks.

```ts
async function* streamTokens(text: string, delayMs?: number): AsyncGenerator<string>
```

```ts
for await (const chunk of streamTokens("hello world", 10)) {
  console.log(chunk); // "hello "  then  "world"
}
```

Concepts: `async function*`, `yield`, and `for await...of` on the consuming side.

## Part 2 — `useStream` (the consumer hook)

```ts
function useStream(): {
  text: string;
  isStreaming: boolean;
  done: boolean;
  start: (factory: () => AsyncIterable<string>) => void;
  cancel: () => void;
}
```

### Requirements

1. `start(factory)` resets `text` to `""`, sets `isStreaming` true / `done` false, then
   iterates `factory()` with `for await...of`, appending each chunk with the **functional
   updater**: `setText(prev => prev + chunk)`.
2. When the stream is exhausted, set `isStreaming` false and `done` true.
3. `cancel()` stops the in-flight loop (no more state updates) but **keeps** the text so far.
4. Calling `start` again **cancels the previous stream** and starts clean — no interleaving
   of old and new output.
5. On unmount, stop the loop — never `setState` on an unmounted component.

### The key idea: a generation counter

The trap here is the same one as [09-autocomplete](/exercise/09-autocomplete)'s race
condition — a stale async loop writing into state after it should have stopped. Use a
`useRef` "generation" number: bump it on every `start`, `cancel`, and unmount. Inside the
loop, capture the generation at start; before each `setText`, bail out if the captured
generation no longer matches the current one.

```ts
const myGen = ++generationRef.current;
for await (const chunk of factory()) {
  if (generationRef.current !== myGen) return; // stale — stop writing
  setText(prev => prev + chunk);
}
```

## Why functional updates (not `setText(text + chunk)`)

Each chunk arrives in a *separate* async tick. A plain `setText(text + chunk)` captures the
`text` from the render that created the closure — a stale snapshot — so chunks clobber each
other. `setText(prev => prev + chunk)` always appends to the latest value. See the
[Functional State Updates](http://localhost:3000/docs/module-8/functional-state-updates) note.

## Constraints

- Use `useState`, `useRef`, `useCallback`, `useEffect` from React.
- The producer must use `yield` (an async generator), not return an array.
- Clean up on unmount and on restart — no orphaned loops writing to dead state.

## Running

```bash
npm test -- 11-streaming-chat   # run the spec
npm run storybook               # see it stream live (StreamDemo story)
```
