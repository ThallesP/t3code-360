import type { ApprovalDecision } from "../t3/wire";

export type Provider = "claude" | "codex" | "gemini" | "muse" | "antigravity" | "other";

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

export type ApprovalChoice = {
  decision: ApprovalDecision;
  label: string;
};

export type QuestionOption = {
  label: string;
  value: string;
};

export type Question = {
  id: string;
  header: string;
  text: string;
  options: QuestionOption[];
  isMultiSelect: boolean;
};

export type Message =
  | { id: string; kind: "user"; text: string }
  | { id: string; kind: "subagents"; agents: Subagent[]; seconds: number }
  | { id: string; kind: "assistant"; text: string; isStreaming: boolean }
  | { id: string; kind: "work"; seconds: number; steps: WorkStep[]; isRunning: boolean }
  | { id: string; kind: "approval"; requestId: string; title: string; detail: string; choices: ApprovalChoice[]; isPending: boolean }
  | { id: string; kind: "question"; requestId: string; questions: Question[]; isPending: boolean }
  | { id: string; kind: "error"; text: string };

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
  activeRunId: string | null;
  isSettled: boolean;
  isLoaded: boolean;
  messages: Message[];
};

export function isActive(thread: Thread) {
  return thread.status === "working" || thread.status === "waiting";
}
