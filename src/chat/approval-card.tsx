import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "../components/icon/icon";
import type { ApprovalChoice } from "../entities/thread";
import type { ApprovalDecision } from "../t3/wire";
import { colors } from "../theme/colors";

export type ApprovalCardProps = {
  requestId: string;
  title: string;
  detail: string;
  choices: ApprovalChoice[];
  isPending: boolean;
  onRespond: (requestId: string, decision: ApprovalDecision) => void;
};

export const ApprovalCard = memo(function ApprovalCard({ requestId, title, detail, choices, isPending, onRespond }: ApprovalCardProps) {
  return (
    <View style={[styles.card, isPending && styles.pending]}>
      <View style={styles.header}>
        <Icon name={isPending ? "shield-alert" : "shield-check"} size={15} color={isPending ? colors.warning : colors.subtle} />
        <Text style={styles.title}>{isPending ? title : `${title} Answered`}</Text>
      </View>
      {detail ? (
        <Text style={styles.detail} numberOfLines={8}>
          {detail}
        </Text>
      ) : null}
      {isPending ? (
        <View style={styles.choices}>
          {choices.map((choice, index) => (
            <Pressable key={choice.decision} hasTVPreferredFocus={index === 0} onPress={() => onRespond(requestId, choice.decision)} style={({ focused }) => [styles.choice, index === 0 && styles.primary, focused && styles.focused]}>
              <Text style={[styles.choiceLabel, index === 0 && styles.primaryLabel]}>{choice.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: { gap: 10, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  pending: { borderColor: colors.warning },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 13, fontWeight: "600", color: colors.foreground },
  detail: { fontSize: 12, lineHeight: 18, color: colors.muted, fontFamily: "JetBrains Mono" },
  choices: { flexDirection: "row", gap: 8 },
  choice: { paddingHorizontal: 14, height: 30, borderRadius: 8, justifyContent: "center", backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  primary: { backgroundColor: colors.foreground },
  focused: { borderColor: colors.focus },
  choiceLabel: { fontSize: 12, fontWeight: "600", color: colors.foreground },
  primaryLabel: { color: "#000000" },
});
