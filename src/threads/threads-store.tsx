import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import { AsyncStorage } from "xpo-storage";
import type { Message, Thread } from "../entities/thread";
import { replies, threads as seedThreads } from "../data/seed";

type State = {
  threads: Thread[];
  selectedId: string;
  replyCount: number;
};

type Action =
  | { type: "select"; threadId: string }
  | { type: "send"; text: string }
  | { type: "stream" }
  | { type: "tick" }
  | { type: "create" };

const STREAM_CHARS_PER_FRAME = 5;

function updateSelected(state: State, update: (thread: Thread) => Thread): State {
  return { ...state, threads: state.threads.map((thread) => (thread.id === state.selectedId ? update(thread) : thread)) };
}

function lastMessage(thread: Thread) {
  return thread.messages[thread.messages.length - 1];
}

function streamReply(thread: Thread, fullText: string): Thread {
  const last = lastMessage(thread);
  if (last?.kind !== "assistant" || !last.isStreaming) return thread;
  const text = fullText.slice(0, last.text.length + STREAM_CHARS_PER_FRAME);
  const isStreaming = text.length < fullText.length;
  const messages = thread.messages.map((message): Message => {
    if (message.id === last.id) return { ...last, text, isStreaming };
    if (message.kind === "work" && message.isRunning && !isStreaming) return { ...message, isRunning: false };
    return message;
  });
  return { ...thread, messages, status: isStreaming ? "working" : "done" };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "select":
      return { ...state, selectedId: action.threadId };
    case "send": {
      const id = String(Date.now());
      const messages: Message[] = [
        { id: `${id}-user`, kind: "user", text: action.text },
        { id: `${id}-work`, kind: "work", seconds: 0, isRunning: true, steps: [{ id: `${id}-step`, label: "Thinking", detail: action.text.slice(0, 48) }] },
        { id: `${id}-reply`, kind: "assistant", text: "", isStreaming: true },
      ];
      const next = updateSelected(state, (thread) => ({ ...thread, status: "working", minutesAgo: 0, messages: [...thread.messages, ...messages] }));
      return { ...next, replyCount: state.replyCount + 1 };
    }
    case "stream":
      return updateSelected(state, (thread) => streamReply(thread, replies[(state.replyCount - 1) % replies.length]));
    case "tick":
      return updateSelected(state, (thread) => ({
        ...thread,
        messages: thread.messages.map((message) => (message.kind === "work" && message.isRunning ? { ...message, seconds: message.seconds + 1 } : message)),
      }));
    case "create": {
      const thread: Thread = { id: `new-${Date.now()}`, projectId: "xbox", title: "New thread", branch: "main", provider: "claude", model: "Opus 5.5 High", minutesAgo: 0, status: "idle", messages: [] };
      return { ...state, threads: [thread, ...state.threads], selectedId: thread.id };
    }
    default:
      return state;
  }
}

type ThreadsContextValue = State & {
  selected: Thread;
  dispatch: (action: Action) => void;
};

const ThreadsContext = createContext<ThreadsContextValue | null>(null);

export function ThreadsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { threads: seedThreads, selectedId: "xbox-port", replyCount: 0 });
  const selected = state.threads.find((thread) => thread.id === state.selectedId) ?? state.threads[0];
  const isStreaming = selected.messages.some((message) => message.kind === "assistant" && message.isStreaming);

  useEffect(() => {
    AsyncStorage.getItem("selectedThread").then((threadId) => {
      if (threadId && seedThreads.some((thread) => thread.id === threadId)) dispatch({ type: "select", threadId });
    });
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("selectedThread", state.selectedId);
  }, [state.selectedId]);

  useEffect(() => {
    if (!isStreaming) return;
    const stream = setInterval(() => dispatch({ type: "stream" }), 33);
    const tick = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => {
      clearInterval(stream);
      clearInterval(tick);
    };
  }, [isStreaming]);

  return <ThreadsContext.Provider value={{ ...state, selected, dispatch }}>{children}</ThreadsContext.Provider>;
}

export function useThreads() {
  const value = useContext(ThreadsContext);
  if (!value) throw new Error("useThreads must be used inside ThreadsProvider");
  return value;
}
