import { StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import { ProjectBadge } from "../components/project-badge/project-badge";
import type { Project, Thread } from "../entities/thread";
import { colors } from "../theme/colors";

export type ChatHeaderProps = {
  thread: Thread;
  project: Project;
  isPanelOpen: boolean;
};

export function ChatHeader({ thread, project, isPanelOpen }: ChatHeaderProps) {
  return (
    <View style={styles.header}>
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

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: 8, height: 44, paddingHorizontal: 16 },
  project: { fontSize: 13, color: colors.muted },
  separator: { fontSize: 13, color: colors.faint },
  title: { flex: 1, fontSize: 13, fontWeight: "500", color: colors.foreground },
  actions: { flexDirection: "row", gap: 14 },
});
