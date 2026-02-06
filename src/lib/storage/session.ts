import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SESSION_TOKEN_KEY = "bookflow.session.token";
const SESSION_USER_KEY = "bookflow.session.user";
const SESSION_ISSUED_AT_KEY = "bookflow.session.issuedAt";

export async function saveSessionToken(token: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(SESSION_TOKEN_KEY, token);
    return;
  }

  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token, {
    keychainAccessible: SecureStore.WHEN_UNLOCKED,
  });
}

export async function getSessionToken(): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(SESSION_TOKEN_KEY);
  }

  return SecureStore.getItemAsync(SESSION_TOKEN_KEY);
}

export async function clearSessionToken(): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(SESSION_TOKEN_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
}

export async function saveSessionUser(userJson: string): Promise<void> {
  await AsyncStorage.setItem(SESSION_USER_KEY, userJson);
}

export async function getSessionUser(): Promise<string | null> {
  return AsyncStorage.getItem(SESSION_USER_KEY);
}

export async function clearSessionUser(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_USER_KEY);
}

export async function saveSessionIssuedAt(issuedAtIso: string): Promise<void> {
  await AsyncStorage.setItem(SESSION_ISSUED_AT_KEY, issuedAtIso);
}

export async function getSessionIssuedAt(): Promise<string | null> {
  return AsyncStorage.getItem(SESSION_ISSUED_AT_KEY);
}

export async function clearSessionIssuedAt(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_ISSUED_AT_KEY);
}
