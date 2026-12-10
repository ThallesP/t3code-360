export type Provider = "claude" | "codex" | "gemini" | "muse" | "antigravity";

export type ThreadStatus = "working" | "waiting" | "done" | "idle";

export type WorkStep = {
  id: string;
  label: string;
  detail: string;
};

export type Subagent = {
  provider: Provider;
  label: string;
};

export type Message =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "subagents"; agents: Subagent[]; seconds: number }
  | { id: string; kind: "assistant"; text: string; isStreaming: boolean }
  | { id: string; kind: "work"; seconds: number; steps: WorkStep[]; isRunning: boolean };

export type Project = {
  id: string;
  name: string;
  badge: string;
  badgeBackground: string;
  badgeForeground: string;
};

export type Thread = {
  id: string;
  projectId: string;
  title: string;
  branch: string;
  provider: Provider;
  model: string;
  minutesAgo: number;
  status: ThreadStatus;
  messages: Message[];
};

export function isActive(thread: Thread) {
  return thread.status === "working" || thread.status === "waiting";
}
