import type { ProjectShell, ShellStreamItem, ThreadShell } from "./wire";

export type ShellState = {
  isReady: boolean;
  projects: Map<string, ProjectShell>;
  threads: Map<string, ThreadShell>;
  olderSettledCount: number;
};

export const emptyShell: ShellState = { isReady: false, projects: new Map(), threads: new Map(), olderSettledCount: 0 };

function withEntry<T>(map: Map<string, T>, id: string, value: T) {
  const next = new Map(map);
  next.set(id, value);
  return next;
}

function withoutEntry<T>(map: Map<string, T>, id: string) {
  const next = new Map(map);
  next.delete(id);
  return next;
}

export function applyShellItem(state: ShellState, item: ShellStreamItem): ShellState {
  switch (item.kind) {
    case "snapshot": {
      const { snapshot } = item;
      const projects = new Map(snapshot.projects.map((project) => [project.id, project]));
      if (item.resolvedRepositoryIdentityRoots) return { ...state, projects: new Map([...state.projects, ...projects]) };
      const olderSettledCount = (snapshot.olderSettled?.counts ?? []).reduce((total, { count }) => total + count, 0);
      return { isReady: true, projects, threads: new Map(snapshot.threads.map((thread) => [thread.id, thread])), olderSettledCount };
    }
    case "project.updated":
      return { ...state, projects: withEntry(state.projects, item.project.id, item.project) };
    case "project.removed":
      return { ...state, projects: withoutEntry(state.projects, item.projectId) };
    case "thread.updated":
      if (item.location === "archive") return { ...state, threads: withoutEntry(state.threads, item.thread.id) };
      return { ...state, threads: withEntry(state.threads, item.thread.id, item.thread) };
    case "thread.removed":
      return { ...state, threads: withoutEntry(state.threads, item.threadId) };
    default:
      return state;
  }
}
