import { Modal, StyleSheet } from "react-native";
import {
  ScreenCalibration,
  ScreenCalibrationContent,
  ScreenCalibrationControls,
  ScreenCalibrationCorners,
  ScreenCalibrationDescription,
  ScreenCalibrationFrame,
  ScreenCalibrationTitle,
  ScreenCalibrationValue,
} from "xpo-display";
import { colors } from "../theme/colors";

type ScreenSizeModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function ScreenSizeModal({ visible, onClose }: ScreenSizeModalProps) {
  return (
    <Modal visible={visible} onRequestClose={onClose}>
      <ScreenCalibration onSave={onClose} onCancel={onClose} style={styles.screen}>
        <ScreenCalibrationFrame style={styles.frame} />
        <ScreenCalibrationCorners color={colors.focus} />
        <ScreenCalibrationContent>
          <ScreenCalibrationTitle>Screen size</ScreenCalibrationTitle>
          <ScreenCalibrationDescription>
            Move the blue corners until they just touch the edges of your TV. Every app on this console uses the result.
          </ScreenCalibrationDescription>
          <ScreenCalibrationValue style={styles.value} />
          <ScreenCalibrationControls style={styles.controls} />
        </ScreenCalibrationContent>
      </ScreenCalibration>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  frame: { borderColor: colors.borderStrong, borderRadius: 4 },
  value: { color: colors.foreground, marginTop: 8 },
  controls: { color: colors.subtle },
});
