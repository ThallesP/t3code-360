import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { AsyncStorage } from "xpo-storage";
import type { Project, Thread } from "../entities/thread";
import { answerQuestionsCommand, interruptRunCommand, newId, respondToApprovalCommand, sendMessageCommand, type UserInputAnswers } from "../t3/commands";
import { openRpcConnection, type RpcConnection } from "../t3/rpc-connection";
import { SessionExpiredError, type Session } from "../t3/session";
import { applyShellItem, emptyShell, type ShellState } from "../t3/shell-state";
import { applyThreadItem, emptyThreadDetail, type ThreadDetail } from "../t3/thread-state";
import type { ApprovalDecision, ShellStreamItem, ThreadShell, ThreadStreamItem } from "../t3/wire";
import { messagesFromDetail, NO_PROJECT, projectFromShell, threadFromShell } from "./view-model";

export type ConnectionStatus = "connecting" | "online" | "offline";

type State = {
  status: ConnectionStatus;
  notice: string;
  shell: ShellState;
  details: Map<string, ThreadDetail>;
  paneIds: string[];
  activePane: number;
};

type Action =
  | { type: "status"; status: ConnectionStatus; notice: string }
  | { type: "notice"; notice: string }
  | { type: "shell"; item: ShellStreamItem }
  | { type: "thread"; threadId: string; item: ThreadStreamItem }
  | { type: "select"; threadId: string }
  | { type: "split"; paneIds: string[] }
  | { type: "focus"; pane: number };

function withPane(paneIds: string[], pane: number, threadId: string) {
  const replaced = paneIds[pane];
  return paneIds.map((paneId, index) => {
    if (index === pane) return threadId;
    return paneId === threadId ? replaced : paneId;
  });
}

function detailsOf(details: Map<string, ThreadDetail>, paneIds: string[]) {
  return new Map([...details].filter(([threadId]) => paneIds.includes(threadId)));
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "status":
      return { ...state, status: action.status, notice: action.notice };
    case "notice":
      return { ...state, notice: action.notice };
    case "shell":
      return { ...state, shell: applyShellItem(state.shell, action.item) };
    case "thread": {
      const detail = state.details.get(action.threadId) ?? emptyThreadDetail(action.threadId);
      return { ...state, details: new Map(state.details).set(action.threadId, applyThreadItem(detail, action.item)) };
    }
    case "select": {
      const paneIds = state.paneIds.length > 1 ? withPane(state.paneIds, state.activePane, action.threadId) : [action.threadId];
      return { ...state, paneIds, details: detailsOf(state.details, paneIds), notice: "" };
    }
    case "split":
      return { ...state, paneIds: action.paneIds, details: detailsOf(state.details, action.paneIds), activePane: Math.min(state.activePane, action.paneIds.length - 1) };
    case "focus":
      return { ...state, activePane: action.pane };
    default:
      return state;
  }
}

const initialState: State = { status: "connecting", notice: "", shell: emptyShell, details: new Map(), paneIds: [], activePane: 0 };

const SHELL_OPTIONS = { omitIdleSubagents: true, omitOlderSettled: true };

function isListed(thread: ThreadShell) {
  return thread.lineage.parentThreadId === null && thread.archivedAt === null && thread.deletedAt === null;
}

function byLatestUpdate(left: ThreadShell, right: ThreadShell) {
  return right.updatedAt.localeCompare(left.updatedAt);
}

type ThreadsContextValue = {
  status: ConnectionStatus;
  notice: string;
  isReady: boolean;
  threads: Thread[];
  settledCount: number;
  selectedId: string;
  selected: Thread | undefined;
  panes: Thread[];
  activePane: number;
  projectOf: (thread: Thread) => Project;
  dispatch: (action: { type: "select"; threadId: string } | { type: "focus"; pane: number }) => void;
  watch: (threadId: string) => (() => void) | undefined;
  split: (paneCount: number) => void;
  send: (threadId: string, text: string) => void;
  respond: (threadId: string, requestId: string, decision: ApprovalDecision) => void;
  answer: (threadId: string, requestId: string, answers: UserInputAnswers) => void;
  stop: (thread: Thread) => void;
  createThread: () => void;
};

const ThreadsContext = createContext<ThreadsContextValue | null>(null);

export type ThreadsProviderProps = {
  session: Session;
  onSessionExpired: () => void;
  children: ReactNode;
};

export function ThreadsProvider({ session, onSessionExpired, children }: ThreadsProviderProps) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [connection, setConnection] = useState<RpcConnection | null>(null);
  const [storedId, setStoredId] = useState<string | null | undefined>(undefined);
  const [clockMs, setClockMs] = useState(Date.now);
  const { shell, details, activePane } = state;

  const listed = useMemo(() => [...shell.threads.values()].filter(isListed).sort(byLatestUpdate), [shell.threads]);
  const threads = useMemo(() => listed.map((thread) => threadFromShell(thread, Date.now())).filter((thread) => !thread.isSettled || thread.status !== "idle"), [listed]);
  const projects = useMemo(() => new Map([...shell.projects.values()].map((project) => [project.id, projectFromShell(project)])), [shell.projects]);
  const restoredId = storedId && shell.threads.has(storedId) ? storedId : undefined;
  const fallbackId = storedId === undefined ? "" : (restoredId ?? threads[0]?.id ?? "");
  const paneIds = useMemo(() => (state.paneIds.length > 0 ? state.paneIds : [fallbackId]), [state.paneIds, fallbackId]);
  const selectedId = paneIds[activePane];
  const selectedShell = shell.threads.get(selectedId);
  const panes = useMemo(() => {
    return paneIds.flatMap((paneId) => {
      const paneShell = shell.threads.get(paneId);
      if (!paneShell) return [];
      const detail = details.get(paneId);
      if (!detail) return [threadFromShell(paneShell, clockMs)];
      return [{ ...threadFromShell(paneShell, clockMs), isLoaded: detail.isReady, messages: messagesFromDetail(detail, clockMs) }];
    });
  }, [paneIds, shell.threads, details, clockMs]);
  const selected = panes.find((pane) => pane.id === selectedId);
  const isWorking = panes.some((pane) => pane.status === "working");
  const settledCount = listed.length - threads.length + shell.olderSettledCount;

  useEffect(() => {
    AsyncStorage.getItem("selectedThread").then(setStoredId);
  }, []);

  useEffect(() => {
    if (state.paneIds.length > 0) AsyncStorage.setItem("selectedThread", selectedId);
  }, [state.paneIds, selectedId]);

  useEffect(() => {
    if (!isWorking) return;
    const timer = setInterval(() => setClockMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isWorking]);

  useEffect(() => {
    let isCancelled = false;
    let current: RpcConnection | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let attempt = 0;

    function handleClose(reason: string) {
      setConnection(null);
      if (isCancelled) return;
      dispatch({ type: "status", status: "offline", notice: reason });
      retryTimer = setTimeout(connect, Math.min(15_000, 1_000 * 2 ** attempt++));
    }

    async function connect() {
      dispatch({ type: "status", status: "connecting", notice: "" });
      try {
        current = await openRpcConnection(session, { onClose: handleClose });
      } catch (error) {
        if (error instanceof SessionExpiredError) onSessionExpired();
        else if (error instanceof Error) handleClose(error.message);
        return;
      }
      if (isCancelled) {
        current.close();
        return;
      }
      attempt = 0;
      setConnection(current);
      dispatch({ type: "status", status: "online", notice: "" });
      current.subscribe<ShellStreamItem>("orchestration.subscribeShell", SHELL_OPTIONS, (item) => dispatch({ type: "shell", item }));
    }

    connect();
    return () => {
      isCancelled = true;
      clearTimeout(retryTimer);
      current?.close();
    };
  }, [session, onSessionExpired]);

  const watch = useCallback(
    (threadId: string) => connection?.subscribe<ThreadStreamItem>("orchestration.subscribeThread", { threadId, acceptBoundedSnapshot: true }, (item) => dispatch({ type: "thread", threadId, item })),
    [connection],
  );

  function run(command: object) {
    if (!connection) {
      dispatch({ type: "notice", notice: "Not connected to T3 Code" });
      return;
    }
    connection.request("orchestration.dispatchCommand", command).catch((error: Error) => dispatch({ type: "notice", notice: error.message }));
  }

  function split(paneCount: number) {
    if (paneCount === 1) {
      dispatch({ type: "split", paneIds: [selectedId] });
      return;
    }
    const others = threads.map((thread) => thread.id).filter((threadId) => !paneIds.includes(threadId));
    dispatch({ type: "split", paneIds: [...paneIds, ...others].slice(0, paneCount) });
  }

  function send(threadId: string, text: string) {
    run(sendMessageCommand(threadId, text));
  }

  function respond(threadId: string, requestId: string, decision: ApprovalDecision) {
    run(respondToApprovalCommand(threadId, requestId, decision));
  }

  function answer(threadId: string, requestId: string, answers: UserInputAnswers) {
    run(answerQuestionsCommand(threadId, requestId, answers));
  }

  function stop(thread: Thread) {
    if (thread.activeRunId) run(interruptRunCommand(thread.id, thread.activeRunId));
  }

  function createThread() {
    if (!connection || !selectedShell) return;
    const launch = {
      commandId: newId(),
      creationSource: "mobile",
      projectId: selectedShell.projectId,
      title: "New thread",
      generateTitle: true,
      modelSelection: selectedShell.modelSelection,
      runtimeMode: selectedShell.runtimeMode,
      interactionMode: "default",
      workspaceStrategy: { type: "root" },
    };
    connection.request<{ threadId: string }>("orchestration.launchThread", launch).then(
      ({ threadId }) => dispatch({ type: "select", threadId }),
      (error: Error) => dispatch({ type: "notice", notice: error.message }),
    );
  }

  const value: ThreadsContextValue = {
    status: state.status,
    notice: state.notice,
    isReady: shell.isReady,
    threads,
    settledCount,
    selectedId,
    selected,
    panes,
    activePane,
    projectOf: (thread) => projects.get(thread.projectId) ?? NO_PROJECT,
    dispatch,
    watch,
    split,
    send,
    respond,
    answer,
    stop,
    createThread,
  };

  return <ThreadsContext.Provider value={value}>{children}</ThreadsContext.Provider>;
}

export function useThreads() {
  const value = useContext(ThreadsContext);
  if (!value) throw new Error("useThreads must be used inside ThreadsProvider");
  return value;
}
