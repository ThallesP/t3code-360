import { useState, useTransition } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "../components/icon/icon";
import { pairWithServer, parsePairingRequest, type Session } from "../t3/session";
import { colors } from "../theme/colors";

export type ConnectScreenProps = {
  initialAddress: string;
  notice: string;
  onConnected: (session: Session, address: string) => void;
};

export function ConnectScreen({ initialAddress, notice, onConnected }: ConnectScreenProps) {
  const [address, setAddress] = useState(initialAddress);
  const [code, setCode] = useState("");
  const [error, setError] = useState(notice);
  const [isPairing, startPairing] = useTransition();
  const canConnect = address.trim().length > 0 && (code.trim().length > 0 || address.includes("token=")) && !isPairing;

  function handleConnect() {
    setError("");
    startPairing(async () => {
      try {
        const session = await pairWithServer(parsePairingRequest(address, code));
        onConnected(session, address.trim());
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : String(failure));
      }
    });
  }

  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.wordmark}>
          <Text style={styles.wordmarkStrong}>T3</Text> Code
        </Text>
        <Text style={styles.title}>Connect to your T3 Code</Text>
        <View style={styles.steps}>
          <Text style={styles.step}>1. On your computer, allow LAN access once: t3 up --lan</Text>
          <Text style={styles.step}>2. Create a pairing code: t3 pair --label "Xbox 360" --scope orchestration:read --scope orchestration:operate</Text>
          <Text style={styles.step}>3. Enter the computer's address and the code below.</Text>
        </View>
        <Text style={styles.label}>Server address</Text>
        <TextInput
          value={address}
          onChangeText={setAddress}
          placeholder="192.168.0.10:3773"
          placeholderTextColor={colors.subtle}
          keyboardTitle="T3 Code server address"
          autoFocus={address.length === 0}
          style={styles.input}
        />
        <Text style={styles.label}>Pairing code</Text>
        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder="12 letters and numbers"
          placeholderTextColor={colors.subtle}
          keyboardTitle="Pairing code"
          autoFocus={address.length > 0}
          style={styles.input}
        />
        <Pressable disabled={!canConnect} onPress={handleConnect} style={({ focused }) => [styles.button, canConnect && styles.buttonReady, focused && styles.focused]}>
          {isPairing ? <ActivityIndicator size={14} color="#000000" /> : <Icon name="plug" size={15} color={canConnect ? "#000000" : colors.subtle} />}
          <Text style={[styles.buttonLabel, canConnect && styles.buttonLabelReady]}>{isPairing ? "Connecting" : "Connect"}</Text>
        </Pressable>
        {error ? (
          <View style={styles.error}>
            <Icon name="circle-x" size={14} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background, alignItems: "center", justifyContent: "center" },
  card: { width: 560, backgroundColor: colors.card, borderRadius: 16, borderWidth: 1, borderColor: colors.border, padding: 28, gap: 10 },
  wordmark: { fontSize: 15, color: colors.foreground },
  wordmarkStrong: { fontWeight: "700" },
  title: { fontSize: 22, fontWeight: "600", color: colors.foreground, marginTop: 4 },
  steps: { gap: 4, marginBottom: 8 },
  step: { fontSize: 13, lineHeight: 19, color: colors.muted },
  label: { fontSize: 12, color: colors.subtle, marginTop: 6 },
  input: { fontSize: 15, color: colors.foreground, backgroundColor: colors.raised, borderRadius: 10, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 10 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 42, borderRadius: 10, marginTop: 12, backgroundColor: colors.raised, borderWidth: 1.5, borderColor: "transparent" },
  buttonReady: { backgroundColor: colors.foreground },
  focused: { borderColor: colors.focus },
  buttonLabel: { fontSize: 14, fontWeight: "600", color: colors.subtle },
  buttonLabelReady: { color: "#000000" },
  error: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  errorText: { flex: 1, fontSize: 13, color: colors.danger },
});
