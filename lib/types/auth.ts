/**
 * CrowdPulse Authentication & User Profile Type Contracts
 * Strongly-typed definitions for user roles, profiles, permissions, and demo sessions.
 */

import type { PlaceId } from './api';

export type UserRole = 'admin' | 'operator' | 'visitor';

export interface UserPermissions {
  canDispatchInterventions: boolean;
  canConfigureThresholds: boolean;
  canExportTelemetry: boolean;
  canViewAuditLogs: boolean;
  canSwitchVenue: boolean;
}

export interface UserPreferences {
  defaultPlaceId: PlaceId;
  theme: 'system' | 'light' | 'dark';
  mapPerspective: '2D' | '3D';
  refreshRateSeconds: number;
  alertNotifications: boolean;
  riskThreshold: 'Moderate' | 'High' | 'Critical';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  organization: string;
  department: string;
  avatar: string;
  assignedVenues: PlaceId[];
  preferences: UserPreferences;
  lastLoginAt: string;
  sessionMode: 'demo_authenticated' | 'visitor_guest';
}

export interface AuthSession {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  sessionToken: string | null;
  expiresAt: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthContextValue {
  user: UserProfile | null;
  session: AuthSession;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<{ success: boolean; error?: string }>;
  loginAsDemoRole: (role: UserRole) => Promise<void>;
  continueAsVisitor: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updatePreferences: (preferences: Partial<UserPreferences>) => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
}

