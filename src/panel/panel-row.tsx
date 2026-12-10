import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../theme/colors";

export type PanelRowProps = {
  icon: ReactNode;
  label: string;
  trailing?: ReactNode;
  isStrong?: boolean;
};

export function PanelRow({ icon, label, trailing, isStrong = false }: PanelRowProps) {
  return (
    <Pressable style={({ focused }) => [styles.row, focused && styles.focused]}>
      {icon}
      <Text style={[styles.label, isStrong && styles.strong]} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.trailing}>{trailing}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, height: 30, paddingHorizontal: 10, borderRadius: 7, borderWidth: 1.5, borderColor: "transparent" },
  focused: { borderColor: colors.focus, backgroundColor: colors.raised },
  label: { flex: 1, fontSize: 13, color: colors.muted },
  strong: { color: colors.foreground },
  trailing: { flexDirection: "row", alignItems: "center", gap: 6 },
});
