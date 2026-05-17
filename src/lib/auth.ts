import { db } from '@/lib/db';
import { cookies } from 'next/headers';

// Simple hash function for passwords (in production, use bcrypt)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + 'planner-ai-salt-2024');
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const passwordHash = await hashPassword(password);
  return passwordHash === hash;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session');
  
  if (!sessionCookie?.value) return null;
  
  try {
    const sessionData = JSON.parse(atob(sessionCookie.value));
    const user = await db.user.findUnique({
      where: { id: sessionData.id },
      select: { id: true, email: true, name: true, role: true }
    });
    return user;
  } catch {
    return null;
  }
}

export async function createSession(user: { id: string; email: string; name: string | null; role: string }) {
  const sessionData = btoa(JSON.stringify({ id: user.id, email: user.email, role: user.role }));
  return sessionData;
}

export { hashPassword, verifyPassword };
