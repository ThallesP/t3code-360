import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

export type AssistantMessageProps = {
  text: string;
  isStreaming: boolean;
};

export const AssistantMessage = memo(function AssistantMessage({ text, isStreaming }: AssistantMessageProps) {
  return (
    <View style={styles.message}>
      <Text style={styles.text}>
        {text}
        {isStreaming ? <Text style={styles.caret}> ▍</Text> : null}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  message: { paddingVertical: 2 },
  text: { fontSize: 14, lineHeight: 22, color: colors.foreground },
  caret: { color: colors.focus },
});
