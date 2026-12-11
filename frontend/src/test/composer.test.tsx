import { beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/react";
import { Composer } from "../components/Composer";
import { renderWithProviders } from "./helpers";

class StubRecognition {
  static last: StubRecognition | null = null;
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: ((event: unknown) => void) | null = null;
  onerror: ((event: unknown) => void) | null = null;
  onend: (() => void) | null = null;

  start() {
    StubRecognition.last = this;
  }
  stop() {
    this.onend?.();
  }
  abort() {}

  emit(transcript: string) {
    this.onresult?.({
      resultIndex: 0,
      results: { length: 1, 0: { isFinal: true, 0: { transcript } } },
    });
  }
}

beforeEach(() => {
  StubRecognition.last = null;
  Object.defineProperty(window, "SpeechRecognition", {
    value: StubRecognition,
    configurable: true,
    writable: true,
  });
});

describe("chat composer microphone", () => {
  it("types dictated text into the box and submits only on Enter", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    renderWithProviders(<Composer onSend={onSend} onStop={vi.fn()} busy={false} />, "/");

    await user.click(screen.getByRole("button", { name: "Start voice input" }));
    expect(StubRecognition.last).not.toBeNull();
    expect(StubRecognition.last?.lang).toBe("en-IN");
    StubRecognition.last?.emit("What is ISSDC?");

    const input = document.querySelector<HTMLTextAreaElement>("#chat-input");
    await waitFor(() => expect(input?.value).toBe("What is ISSDC?"));
    expect(onSend).not.toHaveBeenCalled();

    await user.type(input!, "{Enter}");
    expect(onSend).toHaveBeenCalledWith("What is ISSDC?");
  });

  it("recognises Hindi speech after switching the dictation language", async () => {
    const user = userEvent.setup();
    renderWithProviders(<Composer onSend={vi.fn()} onStop={vi.fn()} busy={false} />, "/");

    await user.click(screen.getByRole("button", { name: "Speech language: English" }));
    await user.click(screen.getByRole("button", { name: "Start voice input" }));
    expect(StubRecognition.last?.lang).toBe("hi-IN");

    StubRecognition.last?.emit("आईएसएसडीसी क्या है?");
    const input = document.querySelector<HTMLTextAreaElement>("#chat-input");
    await waitFor(() => expect(input?.value).toContain("आईएसएसडीसी"));
  });

  it("shows a clear message when speech recognition is unavailable", async () => {
    const user = userEvent.setup();
    Object.defineProperty(window, "SpeechRecognition", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "webkitSpeechRecognition", {
      value: undefined,
      configurable: true,
      writable: true,
    });

    renderWithProviders(<Composer onSend={vi.fn()} onStop={vi.fn()} busy={false} />, "/");
    await user.click(screen.getByRole("button", { name: "Start voice input" }));
    expect(screen.getByText("Voice input is not supported in this browser")).not.toBeNull();
  });
});
