/**
 * CrowdPulse Authentication Validation Schemas
 * Strict Zod validation for credentials and profile preferences.
 */

import { z } from 'zod';
import { PlaceIdSchema } from './api';

export const LoginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(4, 'Password must be at least 4 characters long'),
  rememberMe: z.boolean().optional(),
});

export const UserRoleSchema = z.enum(['admin', 'operator', 'visitor']);

export const UserPreferencesSchema = z.object({
  defaultPlaceId: PlaceIdSchema,
  theme: z.enum(['system', 'light', 'dark']),
  mapPerspective: z.enum(['2D', '3D']),
  refreshRateSeconds: z.number().int().min(3).max(60),
  alertNotifications: z.boolean(),
  riskThreshold: z.enum(['Moderate', 'High', 'Critical']),
});

export const ProfileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  title: z.string().min(2, 'Job title is required'),
  organization: z.string().min(2, 'Organization is required'),
  department: z.string().min(2, 'Department is required'),
  preferences: UserPreferencesSchema.optional(),
});

