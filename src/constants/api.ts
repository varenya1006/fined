/**
 * FinEd API Configuration
 *
 * LOCAL TESTING GUIDE:
 * - Android Emulator  → use http://10.0.2.2:8000
 * - iOS Simulator     → use http://localhost:8000
 * - Physical Device   → use http://<YOUR_LAN_IP>:8000  (e.g. http://10.215.53.214:8000)
 *
 * Set CURRENT_ENV to switch between environments.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

type Environment = "local_emulator_android" | "local_emulator_ios" | "local_physical" | "production";

const CURRENT_ENV: Environment = "local_physical";

const BASE_URLS: Record<Environment, string> = {
  local_emulator_android: "http://10.0.2.2:8000",
  local_emulator_ios: "http://localhost:8000",
  local_physical: "http://10.118.235.214:8000",       // ← LAN IP auto-detected
  production: "https://www.myfined.com",
};

export const API_BASE_URL = BASE_URLS[CURRENT_ENV];

/** Prefixed API route builder */
export const apiUrl = (path: string) => `${API_BASE_URL}/api${path}`;

/**
 * Convenience API client using native fetch with JSON defaults.
 *
 * Usage:
 *   const data = await apiClient.get("/courses/getall");
 *   const data = await apiClient.post("/articles/getall", { limit: 10 });
 */
export const apiClient = {
  get: async <T = unknown>(path: string, authToken?: string): Promise<T> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    
    let token = authToken;
    if (!token) {
      try {
        const savedEmail = await AsyncStorage.getItem("@fined_user_email");
        if (savedEmail) {
          token = `mock_token:${savedEmail}`;
        }
      } catch (e) {
        console.error("apiClient failed to load saved email:", e);
      }
    }

    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(apiUrl(path), { method: "GET", headers });
    if (!res.ok) throw new Error(`GET ${path} failed: ${res.status}`);
    return res.json() as Promise<T>;
  },

  post: async <T = unknown>(path: string, body?: unknown, authToken?: string): Promise<T> => {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    
    let token = authToken;
    if (!token) {
      try {
        const savedEmail = await AsyncStorage.getItem("@fined_user_email");
        if (savedEmail) {
          token = `mock_token:${savedEmail}`;
        }
      } catch (e) {
        console.error("apiClient failed to load saved email:", e);
      }
    }

    if (token) headers["Authorization"] = `Bearer ${token}`;
    const res = await fetch(apiUrl(path), {
      method: "POST",
      headers,
      body: JSON.stringify(body ?? {}),
    });
    if (!res.ok) throw new Error(`POST ${path} failed: ${res.status}`);
    return res.json() as Promise<T>;
  },
};

