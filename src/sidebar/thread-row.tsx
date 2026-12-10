import { memo } from "react";
import { Pressable, StyleSheet, Text, View, type NativeMethods } from "react-native";
import type { Ref } from "react";
import { Icon } from "../components/icon/icon";
import { ProjectBadge } from "../components/project-badge/project-badge";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Project, Thread } from "../entities/thread";
import { colors } from "../theme/colors";
import { ThreadStatus } from "./thread-status";

export type ThreadRowProps = {
  ref?: Ref<NativeMethods>;
  thread: Thread;
  project: Project;
  isSelected: boolean;
  onSelect: (threadId: string) => void;
};

export const ThreadRow = memo(function ThreadRow({ ref, thread, project, isSelected, onSelect }: ThreadRowProps) {
  const hasProject = project.id !== "none";
  return (
    <Pressable
      ref={ref}
      onPress={() => onSelect(thread.id)}
      hasTVPreferredFocus={isSelected}
      style={({ focused }) => [styles.row, isSelected && styles.selected, focused && styles.focused]}
    >
      <View style={styles.meta}>
        {hasProject ? <ProjectBadge project={project} /> : <Icon name="circle-dashed" size={14} color={colors.subtle} />}
        <Text style={styles.project} numberOfLines={1}>
          {project.name}
        </Text>
        <ThreadStatus thread={thread} />
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {thread.title}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.branch} numberOfLines={1}>
          {thread.branch}
        </Text>
        <ProviderIcon provider={thread.provider} size={12} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, gap: 3, borderWidth: 1.5, borderColor: "transparent" },
  selected: { backgroundColor: colors.selected },
  focused: { borderColor: colors.focus, backgroundColor: colors.raised },
  meta: { flexDirection: "row", alignItems: "center", gap: 6 },
  project: { flex: 1, fontSize: 11, color: colors.muted },
  title: { fontSize: 13, fontWeight: "500", color: colors.foreground },
  footer: { flexDirection: "row", alignItems: "center", gap: 6 },
  branch: { flex: 1, fontSize: 11, color: colors.subtle },
});
