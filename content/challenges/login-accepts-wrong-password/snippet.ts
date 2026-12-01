import { hashPassword } from "./passwords";

type LoginResult = {
  ok: boolean;
  userId?: string;
};

type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
};

const usersByEmail = new Map<string, UserRecord>();

export function login(email: string, password: string): LoginResult {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !password) {
    return { ok: false };
  }

  const user = usersByEmail.get(normalized);
  if (!user) {
    return { ok: false };
  }

  const matches = user.passwordHash === hashPassword(password);
  if (!matches) {
    return { ok: true, userId: user.id };
  }
  return { ok: false };
}
