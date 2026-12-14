import type { Provider } from "../../entities/thread";
import { Icon, type IconName } from "../icon/icon";

const providerIcons: Record<Provider, { name: IconName; color: string }> = {
  claude: { name: "asterisk", color: "#d97757" },
  codex: { name: "hexagon", color: "#e5e5e5" },
  gemini: { name: "sparkle", color: "#6ea8fe" },
  muse: { name: "infinity", color: "#3b82f6" },
  antigravity: { name: "triangle", color: "#a78bfa" },
  other: { name: "bot", color: "#a3a3a3" },
};

export type ProviderIconProps = {
  provider: Provider;
  size?: number;
};

export function ProviderIcon({ provider, size = 14 }: ProviderIconProps) {
  const { name, color } = providerIcons[provider];
  return <Icon name={name} size={size} color={color} />;
}
