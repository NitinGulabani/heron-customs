type ForgotPasswordSession = {
  email: string;
  resetToken?: string | null;
  otp?: string | null;
};

const STORAGE_KEY = "forgot-password-session";

const getForgotPasswordSession = (): ForgotPasswordSession | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = sessionStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const session = JSON.parse(raw) as ForgotPasswordSession;

    if (!session?.email) {
      return null;
    }

    return session;
  } catch {
    return null;
  }
};

const setForgotPasswordSession = (session: ForgotPasswordSession) => {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
};

const clearForgotPasswordSession = () => {
  sessionStorage.removeItem(STORAGE_KEY);
};

export {
  getForgotPasswordSession,
  setForgotPasswordSession,
  clearForgotPasswordSession,
};
export type { ForgotPasswordSession };
