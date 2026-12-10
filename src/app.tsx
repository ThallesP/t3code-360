import { useState } from "react";
import { StyleSheet, View, useTVEventHandler } from "react-native";
import { ChatView } from "./chat/chat-view";
import { ControllerHints } from "./components/controller-hints/controller-hints";
import { useFeedback } from "./hooks/use-feedback";
import { useGamertag } from "./hooks/use-gamertag";
import { GitPanel } from "./panel/git-panel";
import { Sidebar } from "./sidebar/sidebar";
import { ThreadsProvider, useThreads } from "./threads/threads-store";
import { colors } from "./theme/colors";

function Workspace() {
  const { threads, selectedId, selected, dispatch } = useThreads();
  const [isPanelOpen, setPanelOpen] = useState(true);
  const gamertag = useGamertag();
  const feedback = useFeedback();

  useTVEventHandler(({ eventType, eventKeyAction }) => {
    if (eventKeyAction !== 0) return;
    if (eventType === "y") setPanelOpen((isOpen) => !isOpen);
    if (eventType === "x") dispatch({ type: "create" });
    if (eventType !== "leftShoulder" && eventType !== "rightShoulder") return;
    const index = threads.findIndex((thread) => thread.id === selectedId);
    const step = eventType === "rightShoulder" ? 1 : -1;
    const next = threads[(index + step + threads.length) % threads.length];
    feedback.onSwitch();
    dispatch({ type: "select", threadId: next.id });
  });

  return (
    <View style={styles.app}>
      <View style={styles.workspace}>
        <Sidebar />
        <ChatView isPanelOpen={isPanelOpen} onSend={feedback.onSend} />
        {isPanelOpen ? <GitPanel deviceName={gamertag ? `${gamertag}'s Xbox 360` : "Xbox 360"} branch={selected.branch} /> : null}
      </View>
      <ControllerHints />
    </View>
  );
}

export function App() {
  return (
    <ThreadsProvider>
      <Workspace />
    </ThreadsProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.background },
  workspace: { flex: 1, flexDirection: "row" },
});
