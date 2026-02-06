export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}

export interface OtpChallenge {
  requestId: string;
  phone: string;
  expiresAt: string;
}
