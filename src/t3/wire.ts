export type ModelSelection = { instanceId: string; model: string; options?: { id: string; value: unknown }[] };

export type ProjectShell = {
  id: string;
  title: string;
  workspaceRoot: string;
  archivedAt?: string | null;
  updatedAt: string;
};

export type RuntimeRequestSummary = { id: string; kind: string; blocking?: boolean };

export type RunStatus = "preparing" | "queued" | "starting" | "running" | "waiting" | "completed" | "failed" | "cancelled" | "interrupted" | "rolled_back";

export type ThreadShell = {
  id: string;
  projectId: string;
  title: string;
  providerInstanceId: string;
  modelSelection: ModelSelection;
  runtimeMode: string;
  branch: string | null;
  lineage: { parentThreadId: string | null; rootThreadId: string };
  status: "idle" | RunStatus;
  activeRunId: string | null;
  pendingRuntimeRequest: RuntimeRequestSummary | null;
  latestUserMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
  deletedAt: string | null;
  settledAt: string | null;
  settledOverride: "settled" | "active" | null;
};

export type OlderSettled = { counts: { projectId: string; count: number }[] };

export type ShellSnapshot = {
  snapshotSequence: number;
  projects: ProjectShell[];
  threads: ThreadShell[];
  olderSettled?: OlderSettled;
};

export type ShellStreamItem =
  | { kind: "synchronized" }
  | { kind: "snapshot-required" }
  | { kind: "snapshot"; snapshot: ShellSnapshot; resolvedRepositoryIdentityRoots?: string[] }
  | { kind: "project.updated"; sequence: number; project: ProjectShell }
  | { kind: "project.removed"; sequence: number; projectId: string }
  | { kind: "thread.updated"; sequence: number; location: "active" | "archive"; thread: ThreadShell }
  | { kind: "thread.removed"; sequence: number; location: "active" | "archive"; threadId: string };

type TurnItemBase = {
  id: string;
  threadId: string;
  runId: string | null;
  nodeId: string | null;
  parentItemId: string | null;
  ordinal: number;
  status: string;
  title: string | null;
  startedAt: string | null;
  completedAt: string | null;
  updatedAt: string;
};

export type UserInputQuestion = {
  id: string;
  header: string;
  question: string;
  options: { label: string; description: string; value?: string }[];
  multiSelect?: boolean;
  allowCustomAnswer?: boolean;
};

export type ApprovalOption = { decision: ApprovalDecision; label: string };

export type ApprovalDecision = "accept" | "acceptForSession" | "acceptAlways" | "decline" | "cancel";

export type TurnItem = TurnItemBase &
  (
    | { type: "user_message"; text: string; inputIntent?: string }
    | { type: "assistant_message"; text: string; streaming: boolean }
    | { type: "reasoning"; text: string; streaming: boolean }
    | { type: "command_execution"; input: string }
    | { type: "file_change"; fileName: string; additions?: number; deletions?: number }
    | { type: "web_search"; patterns?: string[] }
    | { type: "file_search"; pattern?: string }
    | { type: "dynamic_tool"; toolName: string | null }
    | { type: "subagent"; providerInstanceId: string; prompt?: string; progress?: string }
    | { type: "approval_request"; requestId: string; requestKind: string; prompt?: string; reason?: string; options?: ApprovalOption[] }
    | { type: "user_input_request"; requestId: string; questions: UserInputQuestion[] }
    | { type: "error"; failure: { message?: string } }
    | { type: "proposed_plan"; markdown: string; streaming: boolean }
    | { type: "todo_list" | "checkpoint" | "notification" | "system_notice" | "compaction" | "fork" | "handoff" | "node" | "run" | "provider_thread" | "thread_created" | "run_interrupt_request" | "run_interrupt_result" }
  );

export type ProjectedTurnItem = { position: number; visibility: "local" | "inherited" | "synthetic"; item: TurnItem };

export type Run = { id: string; status: RunStatus; startedAt?: string | null; completedAt?: string | null };

export type RuntimeRequest = { id: string; kind: string; status: "pending" | "resolved" | "expired" | "cancelled" };

export type ThreadProjection = {
  runs: Run[];
  runtimeRequests: RuntimeRequest[];
  visibleTurnItems: ProjectedTurnItem[];
};

export type DomainEvent =
  | { type: "turn-item.updated"; threadId: string; payload: TurnItem }
  | { type: "run.created" | "run.updated"; threadId: string; payload: Run }
  | { type: "runtime-request.updated"; threadId: string; payload: RuntimeRequest }
  | { type: "other"; threadId: string };

export type ThreadStreamItem =
  | { kind: "synchronized" }
  | { kind: "snapshot"; snapshotSequence: number; projection: ThreadProjection; hasMoreHistory?: boolean }
  | { kind: "event"; sequence: number; event: DomainEvent }
  | { kind: "unknown-event"; sequence: number };
