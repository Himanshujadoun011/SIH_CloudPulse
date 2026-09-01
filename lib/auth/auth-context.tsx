'use client';

import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import type {
  UserProfile,
  UserRole,
  UserPreferences,
  AuthSession,
  LoginCredentials,
  AuthContextValue,
} from '@/lib/types/auth';
import { DEMO_USERS, verifyDemoCredentials } from './demo-users';

const SESSION_STORAGE_KEY = 'crowdpulse_demo_session';

const defaultUnauthenticatedSession: AuthSession = {
  user: null,
  isAuthenticated: false,
  isDemoMode: true,
  sessionToken: null,
  expiresAt: null,
};

function getInitialSession(): AuthSession {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AuthSession;
        if (parsed && (parsed.user || parsed.isAuthenticated)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  return defaultUnauthenticatedSession;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession>(getInitialSession);
  const [user, setUser] = useState<UserProfile | null>(() => session.user);
  const [isLoading, setIsLoading] = useState(false);

  const saveSession = useCallback((newSession: AuthSession) => {
    setSession(newSession);
    setUser(newSession.user);
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(newSession));
      }
    } catch {
      // Ignore storage errors in restricted frames
    }
  }, []);

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);
      try {
        const result = await verifyDemoCredentials(credentials.email, credentials.password);
        if (result.success && result.user) {
          const newSession: AuthSession = {
            user: result.user,
            isAuthenticated: true,
            isDemoMode: true,
            sessionToken: `demo_${result.user.role}_${Date.now()}`,
            expiresAt: new Date(Date.now() + 86400000).toISOString(),
          };
          saveSession(newSession);
          return { success: true };
        }
        return { success: false, error: result.error || 'Authentication failed' };
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Login failed';
        return { success: false, error: message };
      } finally {
        setIsLoading(false);
      }
    },
    [saveSession]
  );

  const loginAsDemoRole = useCallback(
    async (role: UserRole) => {
      setIsLoading(true);
      const targetUser = DEMO_USERS[role] || DEMO_USERS.operator;
      const newSession: AuthSession = {
        user: { ...targetUser, lastLoginAt: new Date().toISOString() },
        isAuthenticated: true,
        isDemoMode: true,
        sessionToken: `demo_${role}_${Date.now()}`,
        expiresAt: new Date(Date.now() + 86400000).toISOString(),
      };
      saveSession(newSession);
      setIsLoading(false);
    },
    [saveSession]
  );

  const continueAsVisitor = useCallback(async () => {
    setIsLoading(true);
    const newSession: AuthSession = {
      user: { ...DEMO_USERS.visitor, lastLoginAt: new Date().toISOString() },
      isAuthenticated: true,
      isDemoMode: true,
      sessionToken: `demo_visitor_${Date.now()}`,
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
    };
    saveSession(newSession);
    setIsLoading(false);
  }, [saveSession]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    saveSession(defaultUnauthenticatedSession);
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignore
    }
    setIsLoading(false);
  }, [saveSession]);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user) return;
      const updatedUser: UserProfile = {
        ...user,
        ...updates,
      };
      const newSession: AuthSession = {
        ...session,
        user: updatedUser,
      };
      saveSession(newSession);
    },
    [user, session, saveSession]
  );

  const updatePreferences = useCallback(
    async (preferences: Partial<UserPreferences>) => {
      if (!user) return;
      const updatedUser: UserProfile = {
        ...user,
        preferences: {
          ...user.preferences,
          ...preferences,
        },
      };
      const newSession: AuthSession = {
        ...session,
        user: updatedUser,
      };
      saveSession(newSession);
    },
    [user, session, saveSession]
  );

  const switchRole = useCallback(
    async (role: UserRole) => {
      await loginAsDemoRole(role);
    },
    [loginAsDemoRole]
  );

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      login,
      loginAsDemoRole,
      continueAsVisitor,
      logout,
      updateProfile,
      updatePreferences,
      switchRole,
    }),
    [
      user,
      session,
      isLoading,
      login,
      loginAsDemoRole,
      continueAsVisitor,
      logout,
      updateProfile,
      updatePreferences,
      switchRole,
    ]
  );

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
