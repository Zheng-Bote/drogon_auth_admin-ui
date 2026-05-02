# Changelog - admin-ui

All notable changes to the `admin-ui` project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-05-02

### Added
- **System Monitoring**: New "System" page showing split Frontend/Backend info, live health checks (DB status), and GitHub update checks.
- **Embedded Changelog**: The `CHANGELOG.md` is now viewable directly within the "System" section of the application.
- **Security Dashboard**: Profile card on dashboard showing last login time and 2FA status with quick activation link.
- **Enhanced Profile**: Display of last password change and security status banners in the profile page.
- **Role Management**: Implemented full CRUD (Create, Read, Update, Delete) for system roles.
- **Force Password Change**: Added support for the "Force Password Change on next login" workflow in user management and login flow.
- **Audit Summary**: Dashboard card showing a summary of system activities from the last 7 days.
- **Global 401 Handling**: Automatic redirect to login page when the session expires or authentication is required via Axios interceptors.

### Changed
- **API Centralization**: Refactored all components to use a centralized `endpoints.js` configuration for easier maintenance.
- **UI Polishing**: Improved consistency in dialogs, toggles, and feedback notifications.

### Fixed
- **Add User Button**: Fixed the click handler in UsersPage that prevented the dialog from opening.
- **Error Feedback**: Improved handling of 409 Conflict (duplicate keys) from the backend.
- **Quasar Imports**: Fixed version detection in SystemPage to work with Quasar 2/Vue 3 patterns.

## [0.1.0] - 2026-05-01

### Added
- Initial project structure based on Quasar Framework (Vue 3).
- Basic Dashboard with user statistics.
- User management (listing and editing).
- Authentication flow (Login, MFA support).
- Profile management (Personal data, Password change, TOTP setup).
- Roles listing page.
- Main layout with navigation drawer.
- Axios integration with boot files.
- Pinia store for authentication state.

---
*SPDX-License-Identifier: Apache-2.0*
