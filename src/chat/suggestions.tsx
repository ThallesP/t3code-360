import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon, type IconName } from "../components/icon/icon";
import { colors } from "../theme/colors";

const suggestions: { icon: IconName; label: string }[] = [
  { icon: "message-square", label: "Summarize this thread" },
  { icon: "square-terminal", label: "Run the test suite" },
  { icon: "git-pull-request", label: "Open a pull request" },
];

export type SuggestionsProps = {
  onPick: (prompt: string) => void;
};

export function Suggestions({ onPick }: SuggestionsProps) {
  return (
    <View style={styles.row}>
      {suggestions.map((suggestion) => (
        <Pressable key={suggestion.label} onPress={() => onPick(suggestion.label)} style={({ focused }) => [styles.chip, focused && styles.focused]}>
          <Icon name={suggestion.icon} size={13} color={colors.muted} />
          <Text style={styles.label}>{suggestion.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 8, paddingHorizontal: 4, paddingBottom: 10 },
  chip: { flexDirection: "row", alignItems: "center", gap: 6, height: 30, paddingHorizontal: 12, borderRadius: 15, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border },
  focused: { borderColor: colors.focus, backgroundColor: colors.raised },
  label: { fontSize: 12, color: colors.muted },
});
