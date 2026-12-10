import { playToneAsync } from "xpo-audio";
import { ImpactFeedbackStyle, impactAsync, selectionAsync } from "xpo-haptics";

export function useFeedback() {
  return {
    onSwitch() {
      selectionAsync();
      playToneAsync({ frequency: 660, durationMs: 35, volume: 0.12, waveform: "triangle" });
    },
    onSend() {
      impactAsync(ImpactFeedbackStyle.Light);
      playToneAsync({ frequency: 990, durationMs: 50, volume: 0.15, waveform: "sine" });
    },
  };
}
