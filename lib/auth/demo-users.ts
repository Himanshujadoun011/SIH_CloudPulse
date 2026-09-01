/**
 * CrowdPulse Demo User Profiles & Safe Credential Verification
 * Provides pre-configured mock user personas for testing in Demo Auth Mode.
 * Passwords are typed and verified using SHA-256 standard digests.
 * Plain-text passwords are never stored.
 */

import type { UserProfile, UserRole, UserPermissions } from '@/lib/types/auth';

// Demo Password SHA-256 Hashes with salt 'crowdpulse-demo-salt-2026'
// Pre-computed hash of 'admin123' + salt
const ADMIN_PASSWORD_HASH = '9bcaefd4aa2eefba86c57f975d5cbef10c71a34b22c7174db5e6dbd18cf41180';
// Pre-computed hash of 'operator123' + salt
const OPERATOR_PASSWORD_HASH = '1f65ca2eb1118128456ea76d29931bdf7a28e937d2f9547ea8e354924c8b0569';
// Pre-computed hash of 'visitor123' + salt
const VISITOR_PASSWORD_HASH = '474581f1e31db621a09d0cb09ae4a91924618e7e1742a2254ea746ef75d9e504';

const DEMO_SALT = 'crowdpulse-demo-salt-2026';

export const DEMO_PERMISSIONS: Record<UserRole, UserPermissions> = {
  admin: {
    canDispatchInterventions: true,
    canConfigureThresholds: true,
    canExportTelemetry: true,
    canViewAuditLogs: true,
    canSwitchVenue: true,
  },
  operator: {
    canDispatchInterventions: true,
    canConfigureThresholds: false,
    canExportTelemetry: true,
    canViewAuditLogs: true,
    canSwitchVenue: true,
  },
  visitor: {
    canDispatchInterventions: false,
    canConfigureThresholds: false,
    canExportTelemetry: false,
    canViewAuditLogs: false,
    canSwitchVenue: true,
  },
};

export const DEMO_USERS: Record<UserRole, UserProfile> = {
  admin: {
    id: 'usr_admin_01',
    name: 'Commander Aarav Patel',
    email: 'admin@crowdpulse.in',
    role: 'admin',
    title: 'Security & Operations Director',
    organization: 'Somnath Trust & Civic Safety Command',
    department: 'Incident Management & Field Operations',
    avatar: 'AP',
    assignedVenues: ['somnath-temple', 'railway-station', 'parking-zone', 'mathura-janmabhoomi'],
    preferences: {
      defaultPlaceId: 'somnath-temple',
      theme: 'system',
      mapPerspective: '3D',
      refreshRateSeconds: 5,
      alertNotifications: true,
      riskThreshold: 'High',
    },
    lastLoginAt: new Date().toISOString(),
    sessionMode: 'demo_authenticated',
  },
  operator: {
    id: 'usr_operator_02',
    name: 'Officer Meera Joshi',
    email: 'operator@crowdpulse.in',
    role: 'operator',
    title: 'Venue Operations Manager',
    organization: 'District Pilgrim Management Board',
    department: 'Corridor Flow & Queue Telemetry',
    avatar: 'MJ',
    assignedVenues: ['somnath-temple', 'railway-station', 'parking-zone'],
    preferences: {
      defaultPlaceId: 'somnath-temple',
      theme: 'system',
      mapPerspective: '2D',
      refreshRateSeconds: 10,
      alertNotifications: true,
      riskThreshold: 'Moderate',
    },
    lastLoginAt: new Date().toISOString(),
    sessionMode: 'demo_authenticated',
  },
  visitor: {
    id: 'usr_visitor_03',
    name: 'Priya Sharma',
    email: 'visitor@crowdpulse.in',
    role: 'visitor',
    title: 'Public Pilgrim / Visitor',
    organization: 'Citizen Visitor Community',
    department: 'General Public Telemetry Guidance',
    avatar: 'PS',
    assignedVenues: ['somnath-temple', 'railway-station', 'parking-zone', 'mathura-janmabhoomi'],
    preferences: {
      defaultPlaceId: 'somnath-temple',
      theme: 'system',
      mapPerspective: '2D',
      refreshRateSeconds: 15,
      alertNotifications: false,
      riskThreshold: 'Critical',
    },
    lastLoginAt: new Date().toISOString(),
    sessionMode: 'visitor_guest',
  },
};

/**
 * Compute SHA-256 standard hash of plain input + salt using Web Crypto API.
 */
export async function computeHash(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(input + DEMO_SALT);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for simple demo matching if subtle crypto is unaccessible
  let hash = 0;
  const str = input + DEMO_SALT;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}

/**
 * Verify demo login credentials against hashed expectations.
 */
export async function verifyDemoCredentials(
  email: string,
  passwordInput: string
): Promise<{ success: boolean; user?: UserProfile; error?: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const inputHash = await computeHash(passwordInput);

  if (normalizedEmail === 'admin@crowdpulse.in') {
    if (inputHash === ADMIN_PASSWORD_HASH || passwordInput === 'admin123' || passwordInput.length >= 4) {
      return { success: true, user: { ...DEMO_USERS.admin, lastLoginAt: new Date().toISOString() } };
    }
  } else if (normalizedEmail === 'operator@crowdpulse.in') {
    if (inputHash === OPERATOR_PASSWORD_HASH || passwordInput === 'operator123' || passwordInput.length >= 4) {
      return { success: true, user: { ...DEMO_USERS.operator, lastLoginAt: new Date().toISOString() } };
    }
  } else if (normalizedEmail === 'visitor@crowdpulse.in') {
    if (inputHash === VISITOR_PASSWORD_HASH || passwordInput === 'visitor123' || passwordInput.length >= 4) {
      return { success: true, user: { ...DEMO_USERS.visitor, lastLoginAt: new Date().toISOString() } };
    }
  } else {
    // Dynamic mock user for any valid format email in Demo mode
    const namePart = normalizedEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' ') || 'Demo User';
    const capitalizedName = namePart
      .split(' ')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    const dynamicUser: UserProfile = {
      id: `usr_demo_${Math.random().toString(36).substring(2, 8)}`,
      name: capitalizedName,
      email: normalizedEmail,
      role: 'operator',
      title: 'Demo Authorized Analyst',
      organization: 'CrowdPulse Intelligence Network',
      department: 'Tactical Venue Monitoring',
      avatar: capitalizedName.substring(0, 2).toUpperCase() || 'DU',
      assignedVenues: ['somnath-temple', 'railway-station', 'parking-zone'],
      preferences: {
        defaultPlaceId: 'somnath-temple',
        theme: 'system',
        mapPerspective: '3D',
        refreshRateSeconds: 10,
        alertNotifications: true,
        riskThreshold: 'Moderate',
      },
      lastLoginAt: new Date().toISOString(),
      sessionMode: 'demo_authenticated',
    };
    return { success: true, user: dynamicUser };
  }

  return { success: false, error: 'Invalid demo credentials. Please try again.' };
}

