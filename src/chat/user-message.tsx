import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

export type UserMessageProps = {
  text: string;
};

export const UserMessage = memo(function UserMessage({ text }: UserMessageProps) {
  return (
    <View style={styles.bubble}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  bubble: { alignSelf: "flex-end", maxWidth: "80%", backgroundColor: colors.bubble, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 9 },
  text: { fontSize: 14, lineHeight: 20, color: colors.foreground },
});
