// ─────────────────────────────────────────────────────────
//  auth.ts  —  JWT token helpers
// ─────────────────────────────────────────────────────────

export interface JwtPayload {
  sub?: string;
  exp?: number;
  name?: string;
  phone?: string;
  role?: string;
  [key: string]: unknown;
}

const TOKEN_KEY = "authToken";

export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const removeToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

export const decodeToken = (): JwtPayload | null => {
  const token = getToken();
  if (!token) return null;
  try {
    const base64Payload = token.split(".")[1];
    const decoded = atob(base64Payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
};

export const isTokenValid = (): boolean => {
  const payload = decodeToken();
  if (!payload) return false;
  if (!payload.exp) return true;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return payload.exp > nowSeconds;
};

export const getTokenTTL = (): number => {
  const payload = decodeToken();
  if (!payload?.exp) return 0;
  const nowSeconds = Math.floor(Date.now() / 1000);
  return Math.max(0, payload.exp - nowSeconds);
};
