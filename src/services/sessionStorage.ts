/**
 * Persist API URL + auth token across app restarts.
 * - URL: AsyncStorage (web + native)
 * - Token: SecureStore on native, AsyncStorage on web
 *   (web cannot rely on cookies when the API is on another domain, e.g. Cloudflare)
 */
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

const urlKey = 'finagent.server.v2';
const tokenKey = 'finagent.session.v2';
const tokenOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const web = Platform.OS === 'web';

export const readServer = () => AsyncStorage.getItem(urlKey);
export const saveServer = (url: string) => AsyncStorage.setItem(urlKey, url);
export const clearServer = () => AsyncStorage.removeItem(urlKey);

async function readTokenRecord() {
  const raw = web
    ? await AsyncStorage.getItem(tokenKey)
    : await SecureStore.getItemAsync(tokenKey, tokenOptions);
  return raw ? JSON.parse(raw) as { url: string; token: string } : null;
}

export async function readSessionToken(server: string) {
  const saved = await readTokenRecord();
  return saved?.url === server ? saved.token : undefined;
}

export async function saveSessionToken(url: string, token: string) {
  const payload = JSON.stringify({ url, token });
  if (web) return AsyncStorage.setItem(tokenKey, payload);
  return SecureStore.setItemAsync(tokenKey, payload, tokenOptions);
}

export async function clearSessionToken() {
  if (web) return AsyncStorage.removeItem(tokenKey);
  return SecureStore.deleteItemAsync(tokenKey, tokenOptions);
}

/** @deprecated use readSessionToken / saveSessionToken / clearSessionToken */
export const readNativeToken = readSessionToken;
export const saveNativeToken = saveSessionToken;
export const clearNativeToken = clearSessionToken;
