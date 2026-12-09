import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import * as authApi from '../api/auth';
import { getOnboarded, setOnboarded } from '../api/db';
import type { User } from '../types/models';

export type AuthStatus = 'booting' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  hasOnboarded: boolean;
  needsProfile: boolean;
}

interface AuthContextValue extends AuthState {
  completeOnboarding: () => void;
  /** Throws an ApiError with a user-facing message on failure. */
  signIn: (phone: string, code: string) => Promise<void>;
  completeProfile: (
    patch: Pick<User, 'name'> & Partial<Pick<User, 'email' | 'city'>>,
  ) => Promise<void>;
  setUser: (user: User) => void;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Keeps the branded splash on screen long enough to register. */
export const MIN_SPLASH_MS = 1400;

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));

export function AuthProvider({
  children,
  minSplashMs = MIN_SPLASH_MS,
}: {
  children: React.ReactNode;
  minSplashMs?: number;
}) {
  const [state, setState] = useState<AuthState>({
    status: 'booting',
    user: null,
    hasOnboarded: false,
    needsProfile: false,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([authApi.restoreSession(), getOnboarded(), wait(minSplashMs)])
      .then(([user, hasOnboarded]) => {
        if (!cancelled) {
          setState({
            status: user ? 'signedIn' : 'signedOut',
            user,
            hasOnboarded,
            needsProfile: !!user && !user.name,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState(s => ({ ...s, status: 'signedOut' }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [minSplashMs]);

  const completeOnboarding = useCallback(() => {
    setState(s => ({ ...s, hasOnboarded: true }));
    setOnboarded().catch(() => undefined);
  }, []);

  const signIn = useCallback(async (phone: string, code: string) => {
    const result = await authApi.verifyOtp(phone, code);
    setOnboarded().catch(() => undefined);
    setState({
      status: 'signedIn',
      user: result.user,
      hasOnboarded: true,
      needsProfile: result.needsProfile,
    });
  }, []);

  const completeProfile = useCallback<AuthContextValue['completeProfile']>(
    async patch => {
      const user = await authApi.updateProfile(patch);
      setState(s => ({ ...s, user, needsProfile: false }));
    },
    [],
  );

  const setUser = useCallback((user: User) => {
    setState(s => ({ ...s, user }));
  }, []);

  const signOut = useCallback(async () => {
    await authApi.logout();
    setState(s => ({ ...s, status: 'signedOut', user: null, needsProfile: false }));
  }, []);

  const deleteAccount = useCallback(async () => {
    await authApi.deleteAccount();
    setState(s => ({ ...s, status: 'signedOut', user: null, needsProfile: false }));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      completeOnboarding,
      signIn,
      completeProfile,
      setUser,
      signOut,
      deleteAccount,
    }),
    [
      state,
      completeOnboarding,
      signIn,
      completeProfile,
      setUser,
      signOut,
      deleteAccount,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
