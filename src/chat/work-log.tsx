import { memo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import type { WorkStep } from "../entities/thread";
import { colors } from "../theme/colors";

export type WorkLogProps = {
  seconds: number;
  steps: WorkStep[];
  isRunning: boolean;
};

function formatDuration(seconds: number) {
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

export const WorkLog = memo(function WorkLog({ seconds, steps, isRunning }: WorkLogProps) {
  const [isExpanded, setExpanded] = useState(false);
  const showsSteps = isRunning || isExpanded;
  return (
    <View style={styles.log}>
      <Pressable onPress={() => setExpanded(!isExpanded)} style={({ focused }) => [styles.summary, focused && styles.focused]}>
        {isRunning ? <ActivityIndicator size={12} color={colors.muted} /> : null}
        <Text style={styles.summaryText}>{isRunning ? `Working for ${formatDuration(seconds)}` : `Worked for ${formatDuration(seconds)}`}</Text>
        <Icon name={showsSteps ? "chevron-down" : "chevron-right"} size={13} color={colors.subtle} />
      </Pressable>
      {showsSteps ? (
        <View style={styles.steps}>
          {steps.map((step) => (
            <View key={step.id} style={styles.step}>
              <Text style={styles.stepLabel}>{step.label}</Text>
              <Text style={styles.stepDetail} numberOfLines={1}>
                {step.detail}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  log: { gap: 8, paddingBottom: 12, borderBottomWidth: 1, borderColor: colors.border },
  summary: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 6, paddingVertical: 2, marginLeft: -6, borderRadius: 6, borderWidth: 1.5, borderColor: "transparent" },
  focused: { borderColor: colors.focus },
  summaryText: { fontSize: 13, color: colors.muted },
  steps: { gap: 4, paddingLeft: 2 },
  step: { flexDirection: "row", gap: 8 },
  stepLabel: { fontSize: 12, color: colors.muted, fontWeight: "500" },
  stepDetail: { flex: 1, fontSize: 12, color: colors.subtle, fontFamily: "JetBrains Mono" },
});
