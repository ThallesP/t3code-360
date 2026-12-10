import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "../components/icon/icon";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Thread } from "../entities/thread";
import { colors } from "../theme/colors";

export type ComposerProps = {
  thread: Thread;
  onSend: (text: string) => void;
};

export function Composer({ thread, onSend }: ComposerProps) {
  const [draft, setDraft] = useState("");
  const [isInputFocused, setInputFocused] = useState(false);
  const canSend = draft.trim().length > 0;

  function handleSubmit(text: string) {
    if (!text.trim()) return;
    onSend(text.trim());
    setDraft("");
  }

  return (
    <View style={[styles.composer, isInputFocused && styles.composerFocused]}>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={({ nativeEvent }) => handleSubmit(nativeEvent.text)}
        placeholder="Ask anything. @ files, $ skills, / commands"
        placeholderTextColor={colors.subtle}
        keyboardTitle={`Message ${thread.model}`}
        multiline
        onFocus={() => setInputFocused(true)}
        onBlur={() => setInputFocused(false)}
        style={styles.input}
      />
      <View style={styles.toolbar}>
        <Pressable style={({ focused }) => [styles.iconButton, focused && styles.focused]}>
          <Icon name="paperclip" size={15} color={colors.muted} />
        </Pressable>
        <View style={styles.spacer} />
        <Pressable style={({ focused }) => [styles.model, focused && styles.focused]}>
          <ProviderIcon provider={thread.provider} size={13} />
          <Text style={styles.modelLabel}>{thread.model}</Text>
        </Pressable>
        <Pressable
          disabled={!canSend}
          onPress={() => handleSubmit(draft)}
          style={({ focused }) => [styles.send, canSend && styles.sendReady, focused && styles.focused]}
        >
          <Icon name="arrow-up" size={15} color={canSend ? "#000000" : colors.subtle} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  composer: { backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 10, gap: 10 },
  composerFocused: { borderColor: colors.focus },
  input: { fontSize: 14, color: colors.foreground, minHeight: 22, borderRadius: 6 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 8 },
  spacer: { flex: 1 },
  iconButton: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: "transparent" },
  model: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 8, height: 28, borderRadius: 8, borderWidth: 1.5, borderColor: "transparent" },
  modelLabel: { fontSize: 13, color: colors.muted },
  send: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  sendReady: { backgroundColor: colors.foreground },
  focused: { borderColor: colors.focus },
});
