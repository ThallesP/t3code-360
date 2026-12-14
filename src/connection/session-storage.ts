import { AsyncStorage } from "xpo-storage";
import type { Session } from "../t3/session";

export type StoredConnection = {
  session: Session | null;
  address: string;
};

export async function loadConnection(): Promise<StoredConnection> {
  const [sessionJson, address] = await Promise.all([AsyncStorage.getItem("session"), AsyncStorage.getItem("serverAddress")]);
  const session: Session | null = sessionJson ? JSON.parse(sessionJson) : null;
  const isValid = session !== null && session.expiresAtMs > Date.now();
  return { session: isValid ? session : null, address: address ?? "" };
}

export async function saveConnection(session: Session, address: string) {
  await AsyncStorage.setItem("session", JSON.stringify(session));
  await AsyncStorage.setItem("serverAddress", address);
}

export function forgetSession() {
  return AsyncStorage.removeItem("session");
}
