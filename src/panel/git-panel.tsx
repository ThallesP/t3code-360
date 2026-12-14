import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "../components/icon/icon";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Subagent } from "../entities/thread";
import { colors } from "../theme/colors";
import { PanelRow } from "./panel-row";

export type GitPanelProps = {
  deviceName: string;
  branch: string;
  agents: Subagent[];
};

export const GitPanel = memo(function GitPanel({ deviceName, branch, agents }: GitPanelProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.panel, { paddingTop: PANEL_TOP + insets.top, paddingRight: insets.right }]}>
      <View style={styles.card}>
        <PanelRow icon={<Icon name="monitor" size={15} color={colors.muted} />} label={deviceName} isStrong trailing={<Icon name="folder" size={15} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="external-link" size={15} color={colors.subtle} />} label="Open in editor" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="wrench" size={15} color={colors.subtle} />} label="Setup Worktree" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <View style={styles.divider} />
        <PanelRow icon={<Icon name="git-branch" size={15} color={colors.subtle} />} label={branch || "main"} isStrong trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="git-commit-horizontal" size={15} color={colors.subtle} />} label="Commit" trailing={<Icon name="chevron-down" size={14} color={colors.subtle} />} />
        <PanelRow icon={<Icon name="file-diff" size={15} color={colors.subtle} />} label="Changes" trailing={<Text style={styles.diff}>+0 -0</Text>} />
        {agents.length > 0 ? (
          <>
            <View style={styles.divider} />
            <View style={styles.lineageHeader}>
              <Text style={styles.lineageLabel}>Lineage · {agents.length} subagents</Text>
              <Icon name="ellipsis" size={14} color={colors.subtle} />
            </View>
            {agents.map((agent, index) => (
              <PanelRow key={`${agent.label}-${index}`} icon={<ProviderIcon provider={agent.provider} size={14} />} label={agent.label} isStrong />
            ))}
          </>
        ) : null}
      </View>
    </View>
  );
});

const PANEL_TOP = 52;

const styles = StyleSheet.create({
  panel: { width: 260 },
  card: { backgroundColor: colors.card, borderRadius: 12, borderWidth: 1, borderColor: colors.border, padding: 6, gap: 1 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6, marginHorizontal: 4 },
  diff: { fontSize: 11, color: colors.subtle, fontFamily: "JetBrains Mono" },
  lineageHeader: { flexDirection: "row", alignItems: "center", height: 26, paddingHorizontal: 10 },
  lineageLabel: { flex: 1, fontSize: 11, color: colors.subtle },
});
