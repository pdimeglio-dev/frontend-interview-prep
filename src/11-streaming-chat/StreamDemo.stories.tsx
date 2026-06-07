import type { Meta, StoryObj } from "@storybook/react";
import { streamTokens, useStream } from "./index";

// ═══════════════════════════════════════════════════════════
// A tiny "LLM chat" demo driven by the useStream hook.
//
// Once you implement streamTokens + useStream in index.ts, this
// component shows the answer typing itself out, with Start / Cancel
// controls — the same loop a real streamed chat UI runs.
// ═══════════════════════════════════════════════════════════

const SAMPLE_ANSWER =
  "Streaming works by yielding tokens from an async generator and " +
  "appending each one to React state with a functional update, so the " +
  "UI re-renders chunk by chunk instead of waiting for the whole response.";

function StreamingChat({ delayMs }: { delayMs: number }) {
  const { text, isStreaming, done, start, cancel } = useStream();

  return (
    <div style={{ maxWidth: 560, fontFamily: "system-ui, sans-serif" }}>
      <h2>💬 Streaming Chat</h2>
      <p style={{ fontSize: "0.85rem", color: "#888" }}>
        Click <strong>Stream answer</strong> to watch tokens arrive one at a time
        (delay: {delayMs}ms/token). <strong>Cancel</strong> stops mid-stream and keeps
        the partial text.
      </p>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem" }}>
        <button onClick={() => start(() => streamTokens(SAMPLE_ANSWER, delayMs))}>
          Stream answer
        </button>
        <button onClick={cancel} disabled={!isStreaming}>
          Cancel
        </button>
      </div>

      <div
        style={{
          minHeight: 120,
          padding: "1rem",
          border: "1px solid #333",
          borderRadius: 8,
          background: "#1113",
          whiteSpace: "pre-wrap",
          lineHeight: 1.5,
        }}
      >
        {text}
        {isStreaming && <span className="cursor">▍</span>}
      </div>

      <p style={{ fontSize: "0.8rem", color: "#666", marginTop: "0.5rem" }}>
        {isStreaming ? "⏳ streaming…" : done ? "✅ done" : "idle"}
      </p>
    </div>
  );
}

const meta: Meta<typeof StreamingChat> = {
  title: "Exercises/Streaming Chat",
  component: StreamingChat,
  parameters: { layout: "padded" },
  argTypes: {
    delayMs: {
      control: { type: "range", min: 0, max: 200, step: 10 },
      description: "Delay between tokens in milliseconds",
    },
  },
};

export default meta;
type Story = StoryObj<typeof StreamingChat>;

export const Default: Story = { args: { delayMs: 40 } };
export const FastStream: Story = { args: { delayMs: 10 } };
export const SlowStream: Story = { args: { delayMs: 120 } };
