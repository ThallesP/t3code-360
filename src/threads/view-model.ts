import type { ApprovalChoice, Message, Project, Provider, Thread, ThreadStatus, WorkStep } from "../entities/thread";
import { isItemVisible, type ThreadDetail } from "../t3/thread-state";
import type { ProjectShell, ThreadShell, TurnItem } from "../t3/wire";

const BADGE_COLORS = [
  { background: "#3b0d12", foreground: "#f87171" },
  { background: "#2563eb", foreground: "#ffffff" },
  { background: "#f59e0b", foreground: "#ffffff" },
  { background: "#14532d", foreground: "#4ade80" },
  { background: "#3b0764", foreground: "#c084fc" },
  { background: "#083344", foreground: "#22d3ee" },
];

const PROVIDERS: Record<string, Provider> = { claudeAgent: "claude", codex: "codex", gemini: "gemini", muse: "muse", antigravity: "antigravity" };

const STATUSES: Record<ThreadShell["status"], ThreadStatus> = {
  idle: "idle",
  preparing: "working",
  queued: "working",
  starting: "working",
  running: "working",
  waiting: "waiting",
  completed: "done",
  failed: "idle",
  cancelled: "idle",
  interrupted: "idle",
  rolled_back: "idle",
};

const APPROVAL_TITLES: Record<string, string> = {
  command: "Run this command?",
  "file-read": "Read this file?",
  "file-change": "Apply these edits?",
  "file-write": "Write this file?",
};

const DEFAULT_CHOICES: ApprovalChoice[] = [
  { decision: "accept", label: "Approve" },
  { decision: "decline", label: "Decline" },
];

const HIDDEN_ITEMS = new Set<TurnItem["type"]>(["checkpoint", "notification", "system_notice", "compaction", "fork", "handoff", "node", "run", "provider_thread", "thread_created", "run_interrupt_request", "run_interrupt_result"]);

export const NO_PROJECT: Project = { id: "none", name: "No project", badge: "", badgeBackground: "transparent", badgeForeground: "#a3a3a3" };

function hashOf(text: string) {
  let hash = 0;
  for (let index = 0; index < text.length; index++) hash = (hash * 31 + text.charCodeAt(index)) | 0;
  return Math.abs(hash);
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function modelLabel(model: string) {
  const labels: string[] = [];
  for (const word of model.replace(/^claude-/, "").split("-")) {
    const previous = labels[labels.length - 1];
    if (/^\d+$/.test(word) && previous && /\d$/.test(previous)) labels[labels.length - 1] = `${previous}.${word}`;
    else labels.push(word === "gpt" ? "GPT" : capitalize(word));
  }
  return labels.join(" ");
}

export function projectFromShell(project: ProjectShell): Project {
  if (project.title === "No project") return { ...NO_PROJECT, id: project.id };
  const initials = project.title
    .split(/[\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  const color = BADGE_COLORS[hashOf(project.id) % BADGE_COLORS.length];
  return { id: project.id, name: project.title, badge: initials, badgeBackground: color.background, badgeForeground: color.foreground };
}

export function threadFromShell(thread: ThreadShell, nowMs: number): Thread {
  const isSettled = thread.settledOverride === "settled" || (thread.settledAt !== null && thread.settledOverride !== "active");
  const isWaitingOnUser = thread.pendingRuntimeRequest !== null && thread.pendingRuntimeRequest.blocking !== false;
  const status = isWaitingOnUser ? "waiting" : STATUSES[thread.status];
  return {
    id: thread.id,
    projectId: thread.projectId,
    title: thread.title,
    branch: thread.branch ?? "",
    provider: PROVIDERS[thread.providerInstanceId] ?? "other",
    model: modelLabel(thread.modelSelection.model),
    minutesAgo: Math.max(0, Math.floor((nowMs - Date.parse(thread.updatedAt)) / 60_000)),
    status: isSettled && status === "done" ? "idle" : status,
    activeRunId: thread.activeRunId,
    isSettled,
    isLoaded: false,
    messages: [],
  };
}

function firstLine(text: string) {
  return text.trim().split("\n")[0] ?? "";
}

function workStep(item: TurnItem): WorkStep {
  const id = item.id;
  switch (item.type) {
    case "reasoning":
      return { id, label: "Thinking", detail: firstLine(item.text) };
    case "command_execution":
      return { id, label: "Ran", detail: firstLine(item.input) };
    case "file_change":
      return { id, label: "Edited", detail: item.fileName };
    case "web_search":
      return { id, label: "Searched", detail: (item.patterns ?? []).join(", ") };
    case "file_search":
      return { id, label: "Searched", detail: item.pattern ?? "" };
    case "dynamic_tool":
      return { id, label: item.title ?? item.toolName ?? "Tool", detail: "" };
    case "proposed_plan":
      return { id, label: "Planned", detail: firstLine(item.markdown) };
    default:
      return { id, label: item.title ?? capitalize(item.type.replace(/_/g, " ")), detail: "" };
  }
}

function secondsBetween(startedAt: string | null, endedAtMs: number) {
  if (!startedAt) return 0;
  return Math.max(0, Math.round((endedAtMs - Date.parse(startedAt)) / 1000));
}

function isRunning(item: TurnItem) {
  return item.status === "running" || item.status === "pending";
}

function groupEndMs(items: TurnItem[], nowMs: number) {
  const last = items[items.length - 1];
  if (items.some(isRunning)) return nowMs;
  return Date.parse(last.completedAt ?? last.updatedAt);
}

type Group = { kind: "work" | "subagents"; items: TurnItem[] };

function messageOfGroup({ kind, items }: Group, nowMs: number): Message {
  const [first] = items;
  const seconds = secondsBetween(first.startedAt, groupEndMs(items, nowMs));
  if (kind === "subagents") {
    const agents = items.map((item) => ({
      provider: item.type === "subagent" ? (PROVIDERS[item.providerInstanceId] ?? "other") : "other",
      label: item.type === "subagent" ? firstLine(item.title ?? item.prompt ?? "Subagent") : "Subagent",
    }));
    return { id: first.id, kind: "subagents", agents, seconds };
  }
  return { id: first.id, kind: "work", seconds, steps: items.map(workStep), isRunning: items.some(isRunning) };
}

function isRequestPending(detail: ThreadDetail, item: TurnItem, requestId: string) {
  const status = detail.runtimeRequests.get(requestId)?.status;
  if (status) return status === "pending";
  return isRunning(item) || item.status === "waiting";
}

function messageOfItem(detail: ThreadDetail, item: TurnItem): Message | null {
  switch (item.type) {
    case "user_message":
      return { id: item.id, kind: "user", text: item.text };
    case "assistant_message":
      return { id: item.id, kind: "assistant", text: item.text, isStreaming: item.streaming || isRunning(item) };
    case "approval_request":
      return {
        id: item.id,
        kind: "approval",
        requestId: item.requestId,
        title: APPROVAL_TITLES[item.requestKind] ?? "Allow this?",
        detail: item.prompt ?? item.reason ?? item.title ?? "",
        choices: item.options?.length ? item.options : DEFAULT_CHOICES,
        isPending: isRequestPending(detail, item, item.requestId),
      };
    case "user_input_request":
      return {
        id: item.id,
        kind: "question",
        requestId: item.requestId,
        questions: item.questions.map((question) => ({
          id: question.id,
          header: question.header,
          text: question.question,
          options: question.options.map((option) => ({ label: option.label, value: option.value ?? option.label })),
          isMultiSelect: question.multiSelect ?? false,
        })),
        isPending: isRequestPending(detail, item, item.requestId),
      };
    case "error":
      return { id: item.id, kind: "error", text: item.failure.message ?? "The run failed" };
    default:
      return null;
  }
}

type Entry = { kind: "message"; message: Message } | Group;

function entriesOf(detail: ThreadDetail) {
  const entries: Entry[] = [];
  for (const item of detail.items) {
    if (HIDDEN_ITEMS.has(item.type) || !isItemVisible(detail, item)) continue;
    const message = messageOfItem(detail, item);
    if (message) {
      entries.push({ kind: "message", message });
      continue;
    }
    const kind = item.type === "subagent" ? "subagents" : "work";
    const last = entries[entries.length - 1];
    if (last?.kind === kind) last.items.push(item);
    else entries.push({ kind, items: [item] });
  }
  return entries;
}

export function messagesFromDetail(detail: ThreadDetail, nowMs: number): Message[] {
  return entriesOf(detail).map((entry) => (entry.kind === "message" ? entry.message : messageOfGroup(entry, nowMs)));
}
