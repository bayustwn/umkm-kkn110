import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

export const TOKEN_COOKIE = 'token';

interface JwtPayload {
  exp?: number;
}

const isHttps = () => typeof window !== 'undefined' && window.location.protocol === 'https:';

export function getToken(): string | undefined {
  return Cookies.get(TOKEN_COOKIE);
}

export function decodeTokenExp(token: string): number | null {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return typeof decoded.exp === 'number' ? decoded.exp : null;
  } catch {
    return null;
  }
}

export function isTokenValid(token?: string): boolean {
  if (!token) return false;
  const exp = decodeTokenExp(token);
  return exp !== null && exp * 1000 > Date.now();
}

export function isTokenExpired(token?: string): boolean {
  if (!token) return false;
  const exp = decodeTokenExp(token);
  return exp !== null && exp * 1000 <= Date.now();
}

export function saveToken(token: string): void {
  const exp = decodeTokenExp(token);
  const options: Cookies.CookieAttributes = {
    path: '/',
    secure: isHttps(),
    sameSite: 'strict',
  };
  if (exp !== null) {
    options.expires = new Date(exp * 1000);
  }
  Cookies.set(TOKEN_COOKIE, token, options);
}

export function removeToken(): void {
  Cookies.remove(TOKEN_COOKIE, { path: '/' });
}
