import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Provider } from "../entities/thread";
import { colors } from "../theme/colors";
import { PanelRow } from "./panel-row";

const lineage: { label: string; provider: Provider; seconds: number }[] = [
  { label: "Share link docs", provider: "antigravity", seconds: 19 },
  { label: "Share link tests", provider: "muse", seconds: 21 },
  { label: "Share link API", provider: "codex", seconds: 23 },
  { label: "Dashboard share button", provider: "claude", seconds: 25 },
];

export type GitPanelProps = {
  deviceName: string;
  branch: string;
};

export const GitPanel = memo(function GitPanel({ deviceName, branch }: GitPanelProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.card}>
        <PanelRow icon={<Icon name="monitor" size={15} color={colors.muted} />} label={deviceName} isStrong trailing={<Icon name="folder" size={15} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="external-link" size={15} color={colors.subtle} />} label="Open in editor" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="wrench" size={15} color={colors.subtle} />} label="Setup Worktree" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <View style={styles.divider} />
        <PanelRow icon={<Icon name="git-branch" size={15} color={colors.subtle} />} label={branch || "main"} isStrong trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="git-commit-horizontal" size={15} color={colors.subtle} />} label="Commit" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="file-diff" size={15} color={colors.subtle} />} label="Changes" trailing={<Text style={styles.diff}>+0 -0</Text>} />
        <View style={styles.divider} />
        <View style={styles.lineageHeader}>
          <Text style={styles.lineageLabel}>Lineage · {lineage.length} running</Text>
          <Icon name="ellipsis" size={14} color={colors.subtle} />
        </View>
        {lineage.map((agent) => (
          <PanelRow key={agent.label} icon={<ProviderIcon provider={agent.provider} size={14} />} label={agent.label} isStrong trailing={<Text style={styles.seconds}>{agent.seconds}s</Text>} />
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  panel: { width: 260, paddingTop: 52, paddingRight: 12 },
  card: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 6, gap: 1 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6, marginHorizontal: 4 },
  diff: { fontSize: 11, color: colors.subtle, fontFamily: "JetBrains Mono" },
  lineageHeader: { flexDirection: "row", alignItems: "center", height: 26, paddingHorizontal: 10 },
  lineageLabel: { flex: 1, fontSize: 11, color: colors.subtle },
  seconds: { fontSize: 11, color: colors.subtle },
});
