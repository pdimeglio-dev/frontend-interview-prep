import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { streamTokens, useStream } from "./index";

// ═══════════════════════════════════════════════════════════
// Part 1 — streamTokens (the async generator / producer)
// ═══════════════════════════════════════════════════════════

describe("streamTokens", () => {
  it("yields chunks that reassemble into the original text", async () => {
    const chunks: string[] = [];
    for await (const c of streamTokens("hello world", 0)) {
      chunks.push(c);
    }
    expect(chunks.length).toBeGreaterThan(1); // streamed in pieces, not one blob
    expect(chunks.join("")).toBe("hello world");
  });

  it("yields nothing for an empty string", async () => {
    const chunks: string[] = [];
    for await (const c of streamTokens("", 0)) {
      chunks.push(c);
    }
    expect(chunks).toEqual([]);
  });

  it("waits delayMs between chunks", async () => {
    vi.useFakeTimers();
    try {
      const out: string[] = [];
      const consume = (async () => {
        for await (const c of streamTokens("a b c", 10)) out.push(c);
      })();

      // Nothing emitted before the first delay elapses.
      await vi.advanceTimersByTimeAsync(0);
      expect(out).toEqual([]);

      await vi.advanceTimersByTimeAsync(10);
      expect(out.join("")).toBe("a ");

      await vi.advanceTimersByTimeAsync(30);
      await consume;
      expect(out.join("")).toBe("a b c");
    } finally {
      vi.useRealTimers();
    }
  });
});

// ═══════════════════════════════════════════════════════════
// Part 2 — useStream (the React consumer hook)
// ═══════════════════════════════════════════════════════════

describe("useStream", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("starts empty and idle", () => {
    const { result } = renderHook(() => useStream());
    expect(result.current.text).toBe("");
    expect(result.current.isStreaming).toBe(false);
    expect(result.current.done).toBe(false);
  });

  it("appends chunks to text as the stream produces them", async () => {
    const { result } = renderHook(() => useStream());

    act(() => {
      result.current.start(() => streamTokens("hello world", 10));
    });
    expect(result.current.isStreaming).toBe(true);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(result.current.text).toBe("hello ");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(result.current.text).toBe("hello world");
  });

  it("flips done and isStreaming when the stream completes", async () => {
    const { result } = renderHook(() => useStream());

    act(() => {
      result.current.start(() => streamTokens("a b", 10));
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });

    expect(result.current.text).toBe("a b");
    expect(result.current.isStreaming).toBe(false);
    expect(result.current.done).toBe(true);
  });

  it("cancel() stops further updates but keeps accumulated text", async () => {
    const { result } = renderHook(() => useStream());

    act(() => {
      result.current.start(() => streamTokens("a b c d", 10));
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(result.current.text).toBe("a ");

    act(() => {
      result.current.cancel();
    });
    expect(result.current.isStreaming).toBe(false);

    // Let the rest of the stream's timers fire — they must be ignored.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(result.current.text).toBe("a ");
    expect(result.current.done).toBe(false);
  });

  it("starting a new stream resets text and abandons the old one", async () => {
    const { result } = renderHook(() => useStream());

    act(() => {
      result.current.start(() => streamTokens("first one", 10));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(result.current.text).toBe("first ");

    // Restart mid-stream with new content.
    act(() => {
      result.current.start(() => streamTokens("second", 10));
    });
    expect(result.current.text).toBe(""); // reset

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    // Only the second stream's output, never a mix of the two.
    expect(result.current.text).toBe("second");
  });

  it("does not update state after unmount", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useStream());

    act(() => {
      result.current.start(() => streamTokens("a b c d", 10));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });

    unmount();

    // Remaining timers fire after unmount — must not throw / warn about
    // setting state on an unmounted component.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
