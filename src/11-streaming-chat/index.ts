import { useCallback, useEffect, useRef, useState } from "react";

/**
 * ─────────────────────────────────────────────────────────────
 * Exercise 11 — Streaming Chat (LLM-style token streaming)
 * See README.md for the full problem description.
 * ─────────────────────────────────────────────────────────────
 *
 * This is the pattern behind a live LLM chat UI: a producer yields
 * text chunks over time, and a React hook appends them to state so
 * the user sees the answer "type itself out".
 *
 * You implement TWO things:
 *   1. streamTokens — an async generator (the producer)
 *   2. useStream    — a React hook that consumes a generator (the consumer)
 */

/** Small awaitable delay so fake timers can drive the stream in tests. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * PART 1 — The producer.
 *
 * An async generator that yields `text` one chunk at a time (word by word,
 * keeping the trailing whitespace) with `delayMs` between chunks.
 *
 * Concepts: `async function*`, `yield`, `for await...of` on the consumer side.
 *
 * @example
 *   for await (const chunk of streamTokens("hi there", 10)) {
 *     process.stdout.write(chunk); // "hi "  then  "there"
 *   }
 */
export async function* streamTokens(
  text: string,
  delayMs = 20
): AsyncGenerator<string, void, unknown> {
  // TODO: implement
  // - Split `text` into chunks (e.g. words including their trailing space):
  //     text.match(/\S+\s*/g) ?? []
  // - For each chunk: `await sleep(delayMs)` then `yield chunk`
  void text;
  void delayMs;
  void sleep;
}

export interface UseStreamResult {
  /** The accumulated text so far. */
  text: string;
  /** True while a stream is actively producing chunks. */
  isStreaming: boolean;
  /** True once a stream has finished naturally (not cancelled). */
  done: boolean;
  /** Begin consuming a fresh stream. Resets text; cancels any in-flight stream. */
  start: (factory: () => AsyncIterable<string>) => void;
  /** Stop the current stream; keeps the text accumulated so far. */
  cancel: () => void;
}

/**
 * PART 2 — The consumer hook.
 *
 * Drives an async iterable into React state, appending each chunk as it arrives.
 *
 * Requirements:
 *  1. `start(factory)` resets `text` to "", sets `isStreaming` true, `done` false,
 *     then iterates the iterable returned by `factory()` with `for await...of`,
 *     appending each chunk with the FUNCTIONAL updater: setText(prev => prev + chunk).
 *  2. When the iterable is exhausted, set `isStreaming` false and `done` true.
 *  3. `cancel()` stops the in-flight loop (no more state updates) but keeps `text`.
 *  4. Calling `start` again cancels the previous stream and starts clean.
 *  5. On unmount, stop the loop — never call setState on an unmounted component.
 *
 * Hint: use a "generation" ref (a number you bump on each start/cancel/unmount).
 * Inside the loop, capture the current generation and bail out the moment it no
 * longer matches — that's how you ignore chunks from a stale/cancelled stream.
 */
export function useStream(): UseStreamResult {
  const [text, setText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [done, setDone] = useState(false);
  const generationRef = useRef(0);

  const start = useCallback((factory: () => AsyncIterable<string>) => {
    // TODO: implement
    // - bump generationRef, capture it in `myGen`
    // - reset state (text "", isStreaming true, done false)
    // - run an async IIFE: for await (const chunk of factory()) { if stale, return; append }
    // - on natural completion (still current gen): isStreaming false, done true
    void factory;
    void setText;
    void setIsStreaming;
    void setDone;
    void generationRef;
  }, []);

  const cancel = useCallback(() => {
    // TODO: bump generationRef so the loop bails; set isStreaming false (keep text)
  }, []);

  // TODO: useEffect cleanup that bumps generationRef on unmount

  return { text, isStreaming, done, start, cancel };
}
