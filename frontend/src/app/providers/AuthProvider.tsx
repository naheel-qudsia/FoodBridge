import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  completeProfileApi,
  createAccountApi,
  getCurrentUserApi,
  googleAuthApi,
  loginApi,
  logoutApi,
} from "../../features/auth/api/auth.api";
import type {
  CompleteProfilePayload,
  CreateAccountPayload,
  LoginPayload,
} from "../../features/auth/auth.types";
import { getAccessToken, setAccessToken } from "../../lib/api/client";
import type { UserAccount } from "../../types/user.types";
import { AuthContext, type AuthContextValue } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(getAccessToken())
  );

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!getAccessToken()) {
        if (active) setIsInitializing(false);
        return;
      }

      try {
        const user = await getCurrentUserApi();
        if (active) {
          setCurrentUser(user);
        }
      } catch {
        setAccessToken(null);
        if (active) {
          setCurrentUser(null);
        }
      } finally {
        if (active) {
          setIsInitializing(false);
        }
      }
    }

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T> => {
    setIsLoading(true);
    try {
      return await fn();
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    (payload: LoginPayload) =>
      run(async () => {
        const session = await loginApi(payload);
        setCurrentUser(session.user);
        return session.user;
      }),
    [run]
  );

  const createAccount = useCallback(
    (payload: CreateAccountPayload) =>
      run(async () => {
        const session = await createAccountApi(payload);
        setCurrentUser(session.user);
        return session.user;
      }),
    [run]
  );

  const googleAuth = useCallback(
    (idToken: string) =>
      run(async () => {
        const session = await googleAuthApi(idToken);
        setCurrentUser(session.user);
        return session.user;
      }),
    [run]
  );

  const completeProfile = useCallback(
    (payload: CompleteProfilePayload) =>
      run(async () => {
        const session = await completeProfileApi(payload);
        setCurrentUser(session.user);
        return session.user;
      }),
    [run]
  );

  const logout = useCallback(
    () =>
      run(async () => {
        try {
          await logoutApi();
        } finally {
          window.google?.accounts?.id?.disableAutoSelect();
          setCurrentUser(null);
        }
      }),
    [run]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isLoading,
      isInitializing,
      login,
      createAccount,
      googleAuth,
      completeProfile,
      logout,
    }),
    [
      currentUser,
      isLoading,
      isInitializing,
      login,
      createAccount,
      googleAuth,
      completeProfile,
      logout,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
