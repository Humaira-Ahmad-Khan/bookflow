import { create } from "zustand";

import { AuthUser, OtpChallenge } from "../domain/auth";
import {
  clearSessionIssuedAt,
  clearSessionToken,
  clearSessionUser,
  getSessionIssuedAt,
  getSessionToken,
  getSessionUser,
  saveSessionIssuedAt,
  saveSessionToken,
  saveSessionUser,
} from "../lib/storage/session";
import { sendOtpChallenge, verifyOtpChallenge } from "../services/auth/mock-auth";

type AuthState = {
  hydrated: boolean;
  token: string | null;
  user: AuthUser | null;
  pendingChallenge: (OtpChallenge & { devCode?: string }) | null;
  bootstrapSession: () => Promise<void>;
  requestOtp: (phone: string) => Promise<OtpChallenge & { devCode: string }>;
  verifyOtp: (input: { code: string; name?: string; email?: string }) => Promise<void>;
  signOut: () => Promise<void>;
};

const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function safeParseUser(raw: string | null): AuthUser | null {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  hydrated: false,
  token: null,
  user: null,
  pendingChallenge: null,

  bootstrapSession: async () => {
    const [token, rawUser, issuedAt] = await Promise.all([getSessionToken(), getSessionUser(), getSessionIssuedAt()]);
    const user = safeParseUser(rawUser);
    const issuedAtMs = issuedAt ? new Date(issuedAt).getTime() : Number.NaN;
    const isSessionFresh = Number.isFinite(issuedAtMs) && Date.now() - issuedAtMs <= SESSION_MAX_AGE_MS;

    if (!token || !user || !isSessionFresh) {
      await Promise.all([clearSessionToken(), clearSessionUser(), clearSessionIssuedAt()]);
      set({
        hydrated: true,
        token: null,
        user: null,
      });
      return;
    }

    set({
      hydrated: true,
      token: token ?? null,
      user,
    });
  },

  requestOtp: async (phone: string) => {
    const challenge = await sendOtpChallenge(phone);
    set({ pendingChallenge: challenge });
    return challenge;
  },

  verifyOtp: async ({ code, name, email }) => {
    const challenge = get().pendingChallenge;
    if (!challenge) {
      throw new Error("No OTP request in progress.");
    }

    const session = await verifyOtpChallenge({
      code,
      email,
      name: name ?? "BookFlow User",
      requestId: challenge.requestId,
    });

    await Promise.all([
      saveSessionToken(session.token),
      saveSessionUser(JSON.stringify(session.user)),
      saveSessionIssuedAt(new Date().toISOString()),
    ]);

    set({
      pendingChallenge: null,
      token: session.token,
      user: session.user,
    });
  },

  signOut: async () => {
    await Promise.all([clearSessionToken(), clearSessionUser(), clearSessionIssuedAt()]);
    set({
      token: null,
      user: null,
      pendingChallenge: null,
    });
  },
}));
