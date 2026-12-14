import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View, useTVEventHandler } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChatView } from "./chat/chat-view";
import { ControllerHints } from "./components/controller-hints/controller-hints";
import { ConnectScreen } from "./connection/connect-screen";
import { forgetSession, loadConnection, saveConnection, type StoredConnection } from "./connection/session-storage";
import { useFeedback } from "./hooks/use-feedback";
import { useGamertag } from "./hooks/use-gamertag";
import { GitPanel } from "./panel/git-panel";
import { Sidebar } from "./sidebar/sidebar";
import type { Session } from "./t3/session";
import { ThreadsProvider, useThreads } from "./threads/threads-store";
import { colors } from "./theme/colors";

const SPLITS = [1, 2, 4, 8];

function Workspace() {
  const { status, notice, isReady, threads, selectedId, selected, panes, activePane, dispatch, split, createThread } = useThreads();
  const [isPanelOpen, setPanelOpen] = useState(true);
  const gamertag = useGamertag();
  const feedback = useFeedback();
  const insets = useSafeAreaInsets();
  const splitIndex = SPLITS.findIndex((paneCount) => paneCount >= panes.length);

  useTVEventHandler(({ eventType, eventKeyAction }) => {
    if (eventKeyAction !== 0) return;
    if (eventType === "y") setPanelOpen((isOpen) => !isOpen);
    if (eventType === "x") createThread();
    if (eventType === "rightTrigger" && splitIndex < SPLITS.length - 1) split(SPLITS[splitIndex + 1]);
    if (eventType === "leftTrigger" && splitIndex > 0) split(SPLITS[splitIndex - 1]);
    if (eventType !== "leftShoulder" && eventType !== "rightShoulder") return;
    if (threads.length === 0) return;
    const index = threads.findIndex((thread) => thread.id === selectedId);
    const step = eventType === "rightShoulder" ? 1 : -1;
    const next = threads[(index + step + threads.length) % threads.length];
    feedback.onSwitch();
    dispatch({ type: "select", threadId: next.id });
  });

  if (!isReady || !selected) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size={20} color={colors.muted} />
        <Text style={styles.loadingText}>{status === "online" ? "Loading your threads" : notice || "Connecting to T3 Code"}</Text>
      </View>
    );
  }

  if (panes.length > 1) {
    const columns = panes.length > 4 ? 4 : 2;
    const rows = [panes.slice(0, columns), panes.slice(columns)].filter((row) => row.length > 0);
    return (
      <View style={styles.app}>
        <View style={[styles.split, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
          {rows.map((row, rowIndex) => (
            <View key={rowIndex} style={styles.workspace}>
              {row.map((pane, column) => {
                const player = rowIndex * columns + column;
                return <ChatView key={player} thread={pane} isPanelOpen={false} player={player} isActive={player === activePane} onSend={feedback.onSend} onActivate={() => dispatch({ type: "focus", pane: player })} />;
              })}
            </View>
          ))}
        </View>
        <ControllerHints />
      </View>
    );
  }

  const agents = selected.messages.flatMap((message) => (message.kind === "subagents" ? message.agents : []));

  return (
    <View style={styles.app}>
      <View style={styles.workspace}>
        <Sidebar />
        <ChatView thread={selected} isPanelOpen={isPanelOpen} onSend={feedback.onSend} />
        {isPanelOpen ? <GitPanel deviceName={gamertag ? `${gamertag}'s Xbox 360` : "Xbox 360"} branch={selected.branch} agents={agents} /> : null}
      </View>
      <ControllerHints />
    </View>
  );
}

export function App() {
  const [connection, setConnection] = useState<StoredConnection | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadConnection().then(setConnection);
  }, []);

  const handleSessionExpired = useCallback(() => {
    forgetSession();
    setNotice("This console's session ended. Pair it again.");
    setConnection((current) => current && { ...current, session: null });
  }, []);

  function handleConnected(session: Session, address: string) {
    saveConnection(session, address);
    setConnection({ session, address });
  }

  if (!connection) return <View style={styles.app} />;
  if (!connection.session) return <ConnectScreen initialAddress={connection.address} notice={notice} onConnected={handleConnected} />;

  return (
    <ThreadsProvider session={connection.session} onSessionExpired={handleSessionExpired}>
      <Workspace />
    </ThreadsProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  workspace: { flex: 1, flexDirection: "row" },
  split: { flex: 1 },
  loading: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { fontSize: 14, color: colors.muted },
});
