import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View, useTVEventHandler, type NativeMethods } from "react-native";
import { Icon } from "../components/icon/icon";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Thread } from "../entities/thread";
import { colors } from "../theme/colors";

export type ComposerProps = {
  thread: Thread;
  isCompact: boolean;
  isActive: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onFocus?: () => void;
};

export function Composer({ thread, isCompact, isActive, onSend, onStop, onFocus }: ComposerProps) {
  const [draft, setDraft] = useState("");
  const [isInputFocused, setInputFocused] = useState(false);
  const canSend = draft.trim().length > 0;
  const canStop = thread.status === "working" && !canSend;
  const inputRef = useRef<NativeMethods>(null);

  useTVEventHandler(({ eventType, eventKeyAction }) => {
    if (eventType === "menu" && eventKeyAction === 0 && isActive) inputRef.current?.focus();
  });

  function handleSubmit(text: string) {
    if (!text.trim()) return;
    onSend(text.trim());
    setDraft("");
  }

  function handleFocus() {
    setInputFocused(true);
    onFocus?.();
  }

  return (
    <View style={[styles.composer, isCompact && styles.compact, isInputFocused && styles.composerFocused]}>
      <TextInput
        ref={inputRef}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={({ nativeEvent }) => handleSubmit(nativeEvent.text)}
        placeholder={isCompact ? "Ask anything" : "Ask anything. @ files, $ skills, / commands"}
        placeholderTextColor={colors.subtle}
        keyboardTitle={`Message ${thread.model}`}
        multiline
        onFocus={handleFocus}
        onBlur={() => setInputFocused(false)}
        style={[styles.input, isCompact && styles.compactInput]}
      />
      <View style={styles.toolbar}>
        {isCompact ? null : (
          <Pressable style={({ focused }) => [styles.iconButton, focused && styles.focused]}>
            <Icon name="paperclip" size={15} color={colors.muted} />
          </Pressable>
        )}
        {isCompact ? null : <View style={styles.spacer} />}
        <Pressable style={({ focused }) => [styles.model, focused && styles.focused]}>
          <ProviderIcon provider={thread.provider} size={13} />
          {isCompact ? null : <Text style={styles.modelLabel}>{thread.model}</Text>}
        </Pressable>
        {canStop ? (
          <Pressable onPress={onStop} style={({ focused }) => [styles.send, styles.sendReady, focused && styles.focused]}>
            <Icon name="square" size={13} color="#000000" />
          </Pressable>
        ) : (
          <Pressable disabled={!canSend} onPress={() => handleSubmit(draft)} style={({ focused }) => [styles.send, canSend && styles.sendReady, focused && styles.focused]}>
            <Icon name="arrow-up" size={15} color={canSend ? "#000000" : colors.subtle} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  composer: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10, gap: 10 },
  compact: { flexDirection: "row", alignItems: "center", borderRadius: 12, paddingHorizontal: 10, paddingTop: 6, paddingBottom: 6 },
  composerFocused: { borderColor: colors.focus },
  input: { fontSize: 14, color: colors.foreground, minHeight: 22, borderRadius: 6 },
  compactInput: { flex: 1 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 8 },
  spacer: { flex: 1 },
  iconButton: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "transparent" },
  model: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8, height: 28, borderRadius: 8, borderWidth: 1.5, borderColor: "transparent" },
  modelLabel: { fontSize: 13, color: colors.muted },
  send: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  sendReady: { backgroundColor: colors.foreground },
  focused: { borderColor: colors.focus },
});
