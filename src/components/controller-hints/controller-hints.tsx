import { memo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { buttonColors, colors } from "../../theme/colors";

type Hint = { glyph: string; color: string; label: string };

const hints: Hint[] = [
  { glyph: "A", color: buttonColors.a, label: "Select" },
  { glyph: "B", color: buttonColors.b, label: "Back" },
  { glyph: "X", color: buttonColors.x, label: "New thread" },
  { glyph: "Y", color: buttonColors.y, label: "Panel" },
  { glyph: "START", color: colors.raised, label: "Message" },
  { glyph: "LB RB", color: colors.raised, label: "Switch thread" },
  { glyph: "LT RT", color: colors.raised, label: "Split screen" },
  { glyph: "RS", color: colors.raised, label: "Scroll" },
];

export const ControllerHints = memo(function ControllerHints() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { height: BAR_HEIGHT + insets.bottom, paddingBottom: insets.bottom, paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right }]}>
      {hints.map((hint) => (
        <View key={hint.label} style={styles.hint}>
          <View style={[styles.glyph, { backgroundColor: hint.color }, hint.glyph.length > 1 && styles.wideGlyph]}>
            <Text style={styles.glyphText}>{hint.glyph}</Text>
          </View>
          <Text style={styles.label}>{hint.label}</Text>
        </View>
      ))}
    </View>
  );
});

const BAR_HEIGHT = 32;

const styles = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", gap: 18, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.sidebar },
  hint: { flexDirection: "row", alignItems: "center", gap: 6 },
  glyph: { minWidth: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 4 },
  wideGlyph: { borderRadius: 5, paddingHorizontal: 6 },
  glyphText: { fontSize: 10, fontWeight: "700", color: "#ffffff" },
  label: { fontSize: 12, color: colors.muted },
});
