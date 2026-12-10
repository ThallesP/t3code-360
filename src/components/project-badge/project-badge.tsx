import { StyleSheet, Text, View } from "react-native";
import type { Project } from "../../entities/thread";

export type ProjectBadgeProps = {
  project: Project;
};

export function ProjectBadge({ project }: ProjectBadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor: project.badgeBackground }]}>
      <Text style={[styles.label, { color: project.badgeForeground }]}>{project.badge}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { width: 16, height: 16, borderRadius: 4, alignItems: "center", justifyContent: "center" },
  label: { fontSize: 8, fontWeight: "700", lineHeight: 10 },
});
