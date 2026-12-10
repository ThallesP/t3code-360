import { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type NativeMethods } from "react-native";
import { projects } from "../data/seed";
import { useThreads } from "../threads/threads-store";
import { colors } from "../theme/colors";
import { AssistantMessage } from "./assistant-message";
import { ChatHeader } from "./chat-header";
import { Composer } from "./composer";
import { SubagentsCard } from "./subagents-card";
import { Suggestions } from "./suggestions";
import { WaitingLine } from "./waiting-line";
import { UserMessage } from "./user-message";
import { WorkLog } from "./work-log";

export type ChatViewProps = {
  isPanelOpen: boolean;
  onSend: () => void;
};

export function ChatView({ isPanelOpen, onSend }: ChatViewProps) {
  const { selected, dispatch } = useThreads();
  const scrollRef = useRef<NativeMethods>(null);
  const project = projects.find((candidate) => candidate.id === selected.projectId) ?? projects[0];
  const isStreaming = selected.messages.some((message) => message.kind === "assistant" && message.isStreaming);
  const contentLength = selected.messages.reduce((total, message) => total + (message.kind === "user" || message.kind === "assistant" ? message.text.length : 0), selected.messages.length);
  const subagents = selected.messages.find((message) => message.kind === "subagents");

  function handleSend(text: string) {
    onSend();
    dispatch({ type: "send", text });
  }

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [selected.id, contentLength]);

  return (
    <View style={styles.chat}>
      <ChatHeader thread={selected} project={project} isPanelOpen={isPanelOpen} />
      <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={styles.messagesContent}>
        {selected.messages.length === 0 ? <Text style={styles.empty}>Start a new thread. Press A on the message box to type.</Text> : null}
        {selected.messages.map((message) => {
          if (message.kind === "user") return <UserMessage key={message.id} text={message.text} />;
          if (message.kind === "work") return <WorkLog key={message.id} seconds={message.seconds} steps={message.steps} isRunning={message.isRunning} />;
          if (message.kind === "subagents") return <SubagentsCard key={message.id} agents={message.agents} seconds={message.seconds} />;
          return <AssistantMessage key={message.id} text={message.text} isStreaming={message.isStreaming} />;
        })}
        {selected.status === "waiting" && subagents?.kind === "subagents" ? <WaitingLine agents={subagents.agents} /> : null}
      </ScrollView>
      <View style={styles.composerArea}>
        {isStreaming ? null : <Suggestions onPick={handleSend} />}
        <Composer thread={selected} onSend={handleSend} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chat: { flex: 1, backgroundColor: colors.background },
  messages: { flex: 1 },
  messagesContent: { gap: 18, paddingHorizontal: 64, paddingTop: 24, paddingBottom: 24 },
  empty: { fontSize: 14, color: colors.subtle, textAlign: "center", marginTop: 120 },
  composerArea: { paddingHorizontal: 56, paddingBottom: 12 },
});
