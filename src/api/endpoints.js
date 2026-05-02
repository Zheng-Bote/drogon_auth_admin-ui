/**
 * SPDX-FileComment: Centralized API endpoints for the admin UI
 * SPDX-FileType: SOURCE
 * SPDX-FileContributor: ZHENG Robert
 * SPDX-FileCopyrightText: 2026 ZHENG Robert
 * SPDX-License-Identifier: Apache-2.0
 */

const AUTH_BASE = '/api/auth/v1';
const ADMIN_BASE = '/api/auth/admin/v1';

export const ENDPOINTS = {
  AUTH: {
    LOGIN: `${AUTH_BASE}/login`,
    LOGIN_TOTP: `${AUTH_BASE}/login/totp`,
    LOGOUT: `${AUTH_BASE}/logout`,
    ME: `${AUTH_BASE}/me`,
    PROFILE: `${AUTH_BASE}/profile`,
    PASSWORD_CHANGE: `${AUTH_BASE}/password/change`,
    PASSWORD_CHANGE_FORCED: `${AUTH_BASE}/password/change-forced`,
    TOTP_SETUP: `${AUTH_BASE}/totp/setup`,
    TOTP_VERIFY: `${AUTH_BASE}/totp/verify`,
  },
  ADMIN: {
    USERS: `${ADMIN_BASE}/users`,
    ROLES: `${ADMIN_BASE}/roles`,
    USER_BY_ID: (id) => `${ADMIN_BASE}/users/${id}`,
    ROLE_BY_ID: (id) => `${ADMIN_BASE}/roles/${id}`,
    AUDIT_SUMMARY: `${ADMIN_BASE}/audit/summary`,
  },
  SYSTEM: {
    INFO: '/api/auth/system/sys-info',
    HEALTH: '/api/auth/system/health-check',
    UPDATE: '/api/auth/system/check-update',
    VERSION: '/api/auth/system/getVersion',
  }
};
