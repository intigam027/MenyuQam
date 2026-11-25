// Ortak yaddaş istifadəçi store (Supabase DB gedərkdə işləyir)
// Hem /api/auth/register  hem de /lib/auth.ts (giriş) buradan istifadə edir

export interface FallbackUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: string;
}

export const FALLBACK_USERS: FallbackUser[] = [];

export function findFallbackUserByEmail(email: string): FallbackUser | undefined {
  return FALLBACK_USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function addFallbackUser(user: FallbackUser): void {
  FALLBACK_USERS.push(user);
}
