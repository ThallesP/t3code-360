import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import { ProviderIcon } from "../components/provider-icon/provider-icon";
import type { Subagent } from "../entities/thread";
import { colors } from "../theme/colors";

export type SubagentsCardProps = {
  agents: Subagent[];
  seconds: number;
};

export const SubagentsCard = memo(function SubagentsCard({ agents, seconds }: SubagentsCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.avatars}>
        {agents.slice(0, 3).map((agent) => (
          <View key={agent.label} style={styles.avatar}>
            <ProviderIcon provider={agent.provider} size={11} />
          </View>
        ))}
        {agents.length > 3 ? <Text style={styles.more}>+{agents.length - 3}</Text> : null}
      </View>
      <View style={styles.summary}>
        <Text style={styles.title}>{agents.length} subagents</Text>
        <Text style={styles.status}>{agents.length} working</Text>
      </View>
      <Text style={styles.seconds}>{seconds}s</Text>
      <Icon name="chevron-down" size={13} color={colors.subtle} />
    </View>
  );
});

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatars: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.raised, borderWidth: 1.5, borderColor: colors.background, alignItems: "center", justifyContent: "center", marginRight: -5 },
  more: { fontSize: 10, color: colors.muted, marginLeft: 8 },
  summary: { flex: 1, gap: 1 },
  title: { fontSize: 12, fontWeight: "600", color: colors.foreground },
  status: { fontSize: 10, color: colors.primary },
  seconds: { fontSize: 12, color: colors.muted },
});
