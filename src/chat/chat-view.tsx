import { useEffect, useRef } from "react";
import { ScrollView, StyleSheet, Text, View, type NativeMethods } from "react-native";
import { Icon } from "../components/icon/icon";
import type { Thread } from "../entities/thread";
import type { UserInputAnswers } from "../t3/commands";
import type { ApprovalDecision } from "../t3/wire";
import { useThreads } from "../threads/threads-store";
import { colors } from "../theme/colors";
import { ApprovalCard } from "./approval-card";
import { AssistantMessage } from "./assistant-message";
import { ChatHeader } from "./chat-header";
import { Composer } from "./composer";
import { QuestionCard } from "./question-card";
import { SubagentsCard } from "./subagents-card";
import { Suggestions } from "./suggestions";
import { UserMessage } from "./user-message";
import { WaitingLine } from "./waiting-line";
import { WorkLog } from "./work-log";

export type ChatViewProps = {
  thread: Thread;
  isPanelOpen: boolean;
  player?: number;
  isActive?: boolean;
  onSend: () => void;
  onActivate?: () => void;
};

export function ChatView({ thread, isPanelOpen, player, isActive = true, onSend, onActivate }: ChatViewProps) {
  const { status, notice, projectOf, watch, send, respond, answer, stop } = useThreads();
  const scrollRef = useRef<NativeMethods>(null);
  const project = projectOf(thread);
  const isWorking = thread.status === "working";
  const contentLength = thread.messages.reduce((total, message) => total + (message.kind === "user" || message.kind === "assistant" ? message.text.length : 0), thread.messages.length);
  const subagents = thread.messages.find((message) => message.kind === "subagents");
  const isCompact = player !== undefined;
  const shownMessages = thread.messages.slice(isCompact ? -12 : -30);
  const hiddenCount = thread.messages.length - shownMessages.length;
  const statusLine = status === "online" ? notice : notice || "Connecting to T3 Code";

  function handleSend(text: string) {
    onSend();
    send(thread.id, text);
  }

  function handleStop() {
    stop(thread);
  }

  function handleRespond(requestId: string, decision: ApprovalDecision) {
    respond(thread.id, requestId, decision);
  }

  function handleAnswer(requestId: string, answers: UserInputAnswers) {
    answer(thread.id, requestId, answers);
  }

  useEffect(() => watch(thread.id), [watch, thread.id]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [thread.id, contentLength, isWorking]);

  return (
    <View style={[styles.chat, isCompact && styles.pane, isCompact && isActive && styles.active]}>
      <ChatHeader thread={thread} project={project} isPanelOpen={isPanelOpen} player={player} />
      <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={[styles.messagesContent, isCompact && styles.compactContent]}>
        {thread.isLoaded && thread.messages.length === 0 ? <Text style={[styles.empty, isCompact && styles.compactEmpty]}>Start a new thread. Press A on the message box to type.</Text> : null}
        {hiddenCount > 0 ? <Text style={styles.earlier}>{hiddenCount} earlier messages are in T3 Code on your computer</Text> : null}
        {shownMessages.map((message) => {
          if (message.kind === "user") return <UserMessage key={message.id} text={message.text} />;
          if (message.kind === "work") return <WorkLog key={message.id} seconds={message.seconds} steps={message.steps} isRunning={message.isRunning} />;
          if (message.kind === "subagents") return <SubagentsCard key={message.id} agents={message.agents} seconds={message.seconds} />;
          if (message.kind === "approval") return <ApprovalCard key={message.id} requestId={message.requestId} title={message.title} detail={message.detail} choices={message.choices} isPending={message.isPending} onRespond={handleRespond} />;
          if (message.kind === "question") return <QuestionCard key={message.id} requestId={message.requestId} questions={message.questions} isPending={message.isPending} onAnswer={handleAnswer} />;
          if (message.kind === "error") {
            return (
              <View key={message.id} style={styles.error}>
                <Icon name="circle-x" size={14} color={colors.danger} />
                <Text style={styles.errorText}>{message.text}</Text>
              </View>
            );
          }
          return <AssistantMessage key={message.id} text={message.text} isStreaming={message.isStreaming} />;
        })}
        {thread.status === "waiting" && subagents?.kind === "subagents" ? <WaitingLine agents={subagents.agents} onStop={handleStop} /> : null}
      </ScrollView>
      <View style={[styles.composerArea, isCompact && styles.compactComposerArea]}>
        {statusLine ? (
          <View style={styles.notice}>
            <Icon name={status === "online" ? "circle-x" : "wifi-off"} size={13} color={colors.warning} />
            <Text style={styles.noticeText} numberOfLines={1}>
              {statusLine}
            </Text>
          </View>
        ) : null}
        {isWorking || isCompact ? null : <Suggestions onPick={handleSend} />}
        <Composer thread={thread} isCompact={isCompact} isActive={isActive} onSend={handleSend} onStop={handleStop} onFocus={onActivate} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chat: { flex: 1, backgroundColor: colors.background },
  active: { borderColor: colors.focus },
  pane: { borderWidth: 1, borderColor: colors.border },
  messages: { flex: 1 },
  messagesContent: { gap: 18, paddingHorizontal: 64, paddingTop: 24, paddingBottom: 24 },
  compactContent: { gap: 12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12 },
  empty: { fontSize: 14, color: colors.subtle, textAlign: "center", marginTop: 120 },
  compactEmpty: { marginTop: 40 },
  earlier: { fontSize: 12, color: colors.subtle, textAlign: "center" },
  error: { flexDirection: "row", alignItems: "center", gap: 8 },
  errorText: { flex: 1, fontSize: 13, lineHeight: 19, color: colors.danger },
  composerArea: { paddingHorizontal: 56, paddingBottom: 12 },
  compactComposerArea: { paddingHorizontal: 8, paddingBottom: 8 },
  notice: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 4, paddingBottom: 8 },
  noticeText: { flex: 1, fontSize: 12, color: colors.warning },
});
