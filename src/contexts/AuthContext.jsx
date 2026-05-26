import { useMemo, useState } from "react";
import { AuthContext } from "./authContextInstance";

const STORAGE_ACCOUNT = "agile_insurance_account_v1";
const STORAGE_SESSION = "agile_insurance_session_v1";
const STORAGE_LEGACY = "agile_insurance_auth_v1";

const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const bootstrapUser = () => {
  const legacy = localStorage.getItem(STORAGE_LEGACY);
  if (legacy) {
    const parsed = safeJsonParse(legacy, null);
    if (parsed?.user && parsed?.credentials) {
      localStorage.setItem(STORAGE_ACCOUNT, JSON.stringify(parsed));
      localStorage.setItem(STORAGE_SESSION, JSON.stringify({ user: parsed.user }));
    }
    localStorage.removeItem(STORAGE_LEGACY);
  }

  const sessionRaw = localStorage.getItem(STORAGE_SESSION);
  const sessionParsed = sessionRaw ? safeJsonParse(sessionRaw, null) : null;
  return sessionParsed?.user ?? null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => bootstrapUser());

  const register = async ({ fullName, email, phone, password }) => {
    const newUser = {
      id: `usr_${crypto.randomUUID ? crypto.randomUUID() : `${Math.random().toString(16).slice(2)}_${Date.now()}`}`,
      fullName,
      email,
      phone,
      membership: "Premium AI",
      createdAt: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_ACCOUNT, JSON.stringify({ user: newUser, credentials: { email, password } }));
    localStorage.setItem(STORAGE_SESSION, JSON.stringify({ user: newUser }));
    setUser(newUser);
    return newUser;
  };

  const login = async ({ email, password }) => {
    const raw = localStorage.getItem(STORAGE_ACCOUNT);
    const parsed = raw ? safeJsonParse(raw, null) : null;
    const storedEmail = parsed?.credentials?.email;
    const storedPassword = parsed?.credentials?.password;
    if (!storedEmail || !storedPassword) {
      const err = new Error("No account found. Please create an account.");
      err.code = "NO_ACCOUNT";
      throw err;
    }
    if (email !== storedEmail || password !== storedPassword) {
      const err = new Error("Invalid email or password.");
      err.code = "INVALID_CREDENTIALS";
      throw err;
    }
    localStorage.setItem(STORAGE_SESSION, JSON.stringify({ user: parsed.user }));
    setUser(parsed.user);
    return parsed.user;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_SESSION);
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      bootstrapped: true,
      register,
      login,
      logout,
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
