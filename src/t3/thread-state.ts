import type { DomainEvent, Run, RuntimeRequest, ThreadStreamItem, TurnItem } from "./wire";

export type ThreadDetail = {
  threadId: string;
  isReady: boolean;
  hasMoreHistory: boolean;
  items: TurnItem[];
  runs: Map<string, Run>;
  runtimeRequests: Map<string, RuntimeRequest>;
};

export function emptyThreadDetail(threadId: string): ThreadDetail {
  return { threadId, isReady: false, hasMoreHistory: false, items: [], runs: new Map(), runtimeRequests: new Map() };
}

function upsertItem(items: TurnItem[], item: TurnItem) {
  const index = items.findIndex((existing) => existing.id === item.id);
  if (index >= 0 && items[index].ordinal === item.ordinal) return items.map((existing, position) => (position === index ? item : existing));
  const rest = items.filter((existing) => existing.id !== item.id);
  let insertAt = rest.length;
  while (insertAt > 0 && rest[insertAt - 1].ordinal > item.ordinal) insertAt--;
  return [...rest.slice(0, insertAt), item, ...rest.slice(insertAt)];
}

function applyEvent(detail: ThreadDetail, event: DomainEvent): ThreadDetail {
  if (event.type === "turn-item.updated") return { ...detail, items: upsertItem(detail.items, event.payload) };
  if (event.type === "run.created" || event.type === "run.updated") return { ...detail, runs: new Map(detail.runs).set(event.payload.id, event.payload) };
  if (event.type === "runtime-request.updated") return { ...detail, runtimeRequests: new Map(detail.runtimeRequests).set(event.payload.id, event.payload) };
  return detail;
}

export function applyThreadItem(detail: ThreadDetail, item: ThreadStreamItem): ThreadDetail {
  if (item.kind === "snapshot") {
    const { projection } = item;
    return {
      threadId: detail.threadId,
      isReady: true,
      hasMoreHistory: item.hasMoreHistory ?? false,
      items: projection.visibleTurnItems.filter((row) => row.visibility !== "synthetic").map((row) => row.item),
      runs: new Map(projection.runs.map((run) => [run.id, run])),
      runtimeRequests: new Map(projection.runtimeRequests.map((request) => [request.id, request])),
    };
  }
  if (item.kind === "event" && item.event.threadId === detail.threadId) return applyEvent(detail, item.event);
  return detail;
}

export function isItemVisible(detail: ThreadDetail, item: TurnItem) {
  const runStatus = item.runId ? detail.runs.get(item.runId)?.status : undefined;
  if (runStatus === "rolled_back") return false;
  const isHeldTurn = item.type === "user_message" && item.inputIntent === "queued_turn" && (runStatus === "queued" || runStatus === "cancelled");
  return !isHeldTurn;
}
