import { StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import type { Thread } from "../entities/thread";
import { colors } from "../theme/colors";
import { relativeTime } from "./relative-time";

export type ThreadStatusProps = {
  thread: Thread;
};

export function ThreadStatus({ thread }: ThreadStatusProps) {
  if (thread.status === "done") {
    return (
      <View style={styles.row}>
        <Icon name="circle-check" size={12} color={colors.success} />
        <Text style={[styles.label, { color: colors.success }]}>Done</Text>
      </View>
    );
  }
  if (thread.status === "waiting" || thread.status === "working") {
    return (
      <View style={styles.row}>
        <Icon name="circle-dashed" size={12} color={colors.muted} />
        <Text style={styles.label}>{thread.status === "waiting" ? "Waiting" : "Working"}</Text>
      </View>
    );
  }
  return <Text style={styles.time}>{relativeTime(thread.minutesAgo)}</Text>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  label: { fontSize: 11, color: colors.muted },
  time: { fontSize: 11, color: colors.subtle },
});
