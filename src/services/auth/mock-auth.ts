import { AuthUser, OtpChallenge } from "../../domain/auth";

type StoredChallenge = OtpChallenge & {
  code: string;
};

const challengeByRequestId = new Map<string, StoredChallenge>();
const usersByPhone = new Map<string, AuthUser>();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomId(prefix: string): string {
  const fragment = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${fragment}`;
}

function randomCode(): string {
  return `${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function sendOtpChallenge(phone: string): Promise<OtpChallenge & { devCode: string }> {
  await sleep(350);

  const requestId = randomId("otp");
  const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
  const code = randomCode();

  const challenge: StoredChallenge = {
    requestId,
    phone,
    expiresAt,
    code,
  };

  challengeByRequestId.set(requestId, challenge);

  return {
    requestId,
    phone,
    expiresAt,
    devCode: code,
  };
}

export async function verifyOtpChallenge(input: {
  requestId: string;
  code: string;
  name?: string;
  email?: string;
}): Promise<{ token: string; user: AuthUser }> {
  await sleep(350);

  const challenge = challengeByRequestId.get(input.requestId);
  if (!challenge) {
    throw new Error("OTP session expired. Please request a new code.");
  }

  if (new Date(challenge.expiresAt).getTime() < Date.now()) {
    challengeByRequestId.delete(input.requestId);
    throw new Error("OTP has expired. Please request a new code.");
  }

  if (challenge.code !== input.code) {
    throw new Error("Invalid OTP code.");
  }

  const existingUser = usersByPhone.get(challenge.phone);
  const resolvedName = input.name?.trim() || "BookFlow User";
  const user: AuthUser = existingUser ?? {
    id: randomId("usr"),
    name: resolvedName,
    phone: challenge.phone,
    email: input.email?.trim() || undefined,
  };

  const updatedUser: AuthUser = {
    ...user,
    name: resolvedName,
    email: input.email?.trim() || user.email,
  };

  usersByPhone.set(updatedUser.phone, updatedUser);
  challengeByRequestId.delete(input.requestId);

  return {
    token: randomId("token"),
    user: updatedUser,
  };
}
