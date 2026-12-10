import { Text, type TextStyle } from "react-native";
import codepoints from "./icon-codepoints.json";

export type IconName = keyof typeof codepoints;

export type IconProps = {
  name: IconName;
  size?: number;
  color?: string;
  style?: TextStyle;
};

export function Icon({ name, size = 16, color = "#a3a3a3", style }: IconProps) {
  return (
    <Text style={[{ fontFamily: "lucide", fontSize: size, lineHeight: size, color, width: size, height: size }, style]}>
      {String.fromCodePoint(codepoints[name])}
    </Text>
  );
}
