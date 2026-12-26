import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { loginApi, logoutApi, registerApi } from "../../features/auth/api/auth.api";
import type { LoginPayload, RegisterPayload } from "../../features/auth/auth.types";
import {
  mockStore,
  isUsingMockApi,
  setAccessToken,
  subscribeMockStore,
  subscribeSessionInvalidation,
} from "../../lib/api/client";
import type { UserAccount, UserRole } from "../../types/user.types";

export interface AuthContextValue {
  currentUser: UserAccount | null;
  registrationReceipt: UserAccount | null;
  storeVersion: number;
  isLoading: boolean;
  sessionNotice: string;
  login: (payload: LoginPayload) => Promise<UserAccount>;
  loginWithGoogleMock: (roleHint?: UserRole) => Promise<UserAccount>;
  register: (payload: RegisterPayload) => Promise<UserAccount>;
  logout: () => Promise<void>;
  switchDemoAccount: (emailOrStatus: string) => UserAccount | null;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [registrationReceipt, setRegistrationReceipt] = useState<UserAccount | null>(null);
  const [liveUser, setLiveUser] = useState<UserAccount | null>(null);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [storeVersion, setStoreVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionNotice, setSessionNotice] = useState("");

  useEffect(() => subscribeSessionInvalidation(message => {
    setLiveUser(null);
    setCurrentUserId(null);
    setSessionNotice(message);
  }), []);

  useEffect(() => {
    return subscribeMockStore(() => {
      setStoreVersion((v) => v + 1);
    });
  }, []);

  const currentUser = useMemo(() => {
    if (!isUsingMockApi()) return liveUser;
    if (currentUserId === null) return null;
    // storeVersion forces recomputation when mockStore.accounts updates
    void storeVersion;
    return mockStore.accounts.find((a) => a.id === currentUserId && a.accountStatus === "active") ?? null;
  }, [currentUserId, storeVersion, liveUser]);

  useEffect(() => {
    if (isUsingMockApi() && currentUserId !== null && !currentUser) {
      setAccessToken(null);
      setCurrentUserId(null);
      setSessionNotice("Your account is not active. Sign in again after activation.");
    }
  }, [currentUserId, currentUser]);

  const login = useCallback(async (payload: LoginPayload): Promise<UserAccount> => {
    setIsLoading(true);
    try {
      const session = await loginApi(payload);
      setSessionNotice("");
      setRegistrationReceipt(null);
      if (!isUsingMockApi()) setLiveUser(session.user);
      setCurrentUserId(session.user.id);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginWithGoogleMock = useCallback(
    async (roleHint: UserRole = "business"): Promise<UserAccount> => {
      if (!isUsingMockApi()) throw new Error("Demo sign-in is disabled in live mode.");
      const email =
        roleHint === "admin"
          ? "admin@foodbridge.org"
          : roleHint === "receiving_organization"
          ? "pickup@hopefoundation.org"
          : "bakery@freshoven.com";
      return login({ email, password: "google-oauth-demo" });
    },
    [login]
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<UserAccount> => {
      setIsLoading(true);
      try {
        const created = await registerApi(payload);
        // Registration creates a pending receipt, not an authenticated session.
        setAccessToken(null);
        setSessionNotice("");
        setLiveUser(null);
        setCurrentUserId(null);
        setRegistrationReceipt(created);
        return created;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await logoutApi();
    } finally {
      setAccessToken(null);
      setSessionNotice("");
      setRegistrationReceipt(null);
      setLiveUser(null);
      setCurrentUserId(null);
      setIsLoading(false);
    }
  }, []);

  const switchDemoAccount = useCallback((email: string): UserAccount | null => {
    if (!isUsingMockApi()) return null;
    const found = mockStore.accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase()
    );
    if (!found || found.accountStatus !== "active") {
      setAccessToken(null);
      setCurrentUserId(null);
      return null;
    }
    setRegistrationReceipt(null);
    setSessionNotice("");
    setAccessToken(`mock-jwt-${found.id}`);
    setCurrentUserId(found.id);
    return found;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      registrationReceipt,
      storeVersion,
      isLoading,
      sessionNotice,
      login,
      loginWithGoogleMock,
      register,
      logout,
      switchDemoAccount,
    }),
    [
      currentUser,
      registrationReceipt,
      storeVersion,
      isLoading,
      sessionNotice,
      login,
      loginWithGoogleMock,
      register,
      logout,
      switchDemoAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
