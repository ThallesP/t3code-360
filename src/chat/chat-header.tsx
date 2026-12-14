import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "../components/icon/icon";
import { ProjectBadge } from "../components/project-badge/project-badge";
import type { Project, Thread } from "../entities/thread";
import { ThreadStatus } from "../sidebar/thread-status";
import { colors, playerColors } from "../theme/colors";

export type ChatHeaderProps = {
  thread: Thread;
  project: Project;
  isPanelOpen: boolean;
  player?: number;
};

export function ChatHeader({ thread, project, isPanelOpen, player }: ChatHeaderProps) {
  const insets = useSafeAreaInsets();
  if (player !== undefined) {
    return (
      <View style={[styles.header, styles.paneHeader]}>
        <View style={[styles.player, { backgroundColor: playerColors[player] }]}>
          <Text style={styles.playerLabel}>P{player + 1}</Text>
        </View>
        <ProjectBadge project={project} />
        <Text style={styles.title} numberOfLines={1}>
          {thread.title}
        </Text>
        <ThreadStatus thread={thread} />
      </View>
    );
  }
  const edge = { height: HEADER_HEIGHT + insets.top, paddingTop: insets.top, paddingRight: isPanelOpen ? 16 : 16 + insets.right };
  return (
    <View style={[styles.header, edge]}>
      <ProjectBadge project={project} />
      <Text style={styles.project}>{project.name}</Text>
      <Text style={styles.separator}>/</Text>
      <Text style={styles.title} numberOfLines={1}>
        {thread.title}
      </Text>
      <View style={styles.actions}>
        <Icon name="square-terminal" size={16} color={colors.subtle} />
        <Icon name="panel-bottom" size={16} color={colors.subtle} />
        <Icon name="panel-right" size={16} color={isPanelOpen ? colors.foreground : colors.subtle} />
      </View>
    </View>
  );
}

const HEADER_HEIGHT = 44;

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 16 },
  paneHeader: { height: 34, paddingLeft: 10, paddingRight: 10, borderBottomWidth: 1, borderColor: colors.border },
  player: { height: 16, paddingHorizontal: 5, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  playerLabel: { fontSize: 9, fontWeight: "700", lineHeight: 11, color: "#000000" },
  project: { fontSize: 13, color: colors.muted },
  separator: { fontSize: 13, color: colors.faint },
  title: { flex: 1, fontSize: 13, fontWeight: "500", color: colors.foreground },
  actions: { flexDirection: "row", gap: 14 },
});
