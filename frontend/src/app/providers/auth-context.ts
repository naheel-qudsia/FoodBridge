import { createContext } from "react";
import type {
  CompleteProfilePayload,
  CreateAccountPayload,
  LoginPayload,
} from "../../features/auth/auth.types";
import type { UserAccount } from "../../types/user.types";

export interface AuthContextValue {
  currentUser: UserAccount | null;
  isLoading: boolean;
  isInitializing: boolean;
  login: (payload: LoginPayload) => Promise<UserAccount>;
  createAccount: (payload: CreateAccountPayload) => Promise<UserAccount>;
  googleAuth: (idToken: string) => Promise<UserAccount>;
  completeProfile: (payload: CompleteProfilePayload) => Promise<UserAccount>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
