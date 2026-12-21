
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  loginApi,
  logoutApi,
  registerApi,
} from "../../features/auth/api/auth.api";

import type {
  LoginPayload,
  RegisterPayload,
} from "../../features/auth/auth.types";

import type { UserAccount } from "../../types/user.types";

export interface AuthContextValue {
  currentUser: UserAccount | null;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<UserAccount>;
  register: (payload: RegisterPayload) => Promise<UserAccount>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(
    async (payload: LoginPayload): Promise<UserAccount> => {
      setIsLoading(true);

      try {
        const session = await loginApi(payload);

        setCurrentUser(session.user);

        return session.user;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<UserAccount> => {
      setIsLoading(true);

      try {
        // Registration creates a Pending account.
        // It must not automatically authenticate the user.
        return await registerApi(payload);
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setIsLoading(true);

    try {
      await logoutApi();
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      isLoading,
      login,
      register,
      logout,
    }),
    [currentUser, isLoading, login, register, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
