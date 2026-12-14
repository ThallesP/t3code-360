import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import type { Subagent } from "../entities/thread";
import { colors } from "../theme/colors";

export type WaitingLineProps = {
  agents: Subagent[];
  onStop: () => void;
};

export function WaitingLine({ agents, onStop }: WaitingLineProps) {
  return (
    <View style={styles.line}>
      <Icon name="loader-circle" size={13} color={colors.muted} />
      <Text style={styles.label}>Waiting on {agents.length} subagents</Text>
      <Text style={styles.names} numberOfLines={1}>
        {agents.map((agent) => agent.label).join(", ")}
      </Text>
      <Pressable onPress={onStop} style={({ focused }) => [styles.stop, focused && styles.focused]}>
        <Text style={styles.stopLabel}>Stop</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontSize: 12, color: colors.muted },
  names: { flex: 1, fontSize: 12, color: colors.subtle },
  stop: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, borderWidth: 1.5, borderColor: "transparent" },
  focused: { borderColor: colors.focus },
  stopLabel: { fontSize: 12, fontWeight: "600", color: colors.foreground },
});
