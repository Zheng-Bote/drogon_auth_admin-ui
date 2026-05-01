# Drogon Auth Admin UI

A professional web-based administration frontend for the Drogon Auth Microservice, built with **Vue 3** and the **Quasar Framework**.

## Features

- **Secure Login**: Two-step authentication process (Password + TOTP).
- **User Management**: Comprehensive CRUD operations for user accounts (list, create, edit, deactivate).
- **Role-Based Access**: View and assign system roles (Administrator, User, etc.).
- **Profile Management**: 
  - Personal details (Name, Language, Timezone).
  - Security settings (Password change, TOTP/2FA activation with QR Code).
  - Communication channels (Email, Pushover, Telegram, WhatsApp).
- **Audit Compliance**: All administrative actions are logged via the backend's audit system.

## Prerequisites

- **Node.js**: v18 or higher.
- **npm**: v9 or higher.
- **Backend**: A running instance of the `drogon_auth` C++ microservice (listening on port 8849 by default).

## Installation

1. Navigate to the frontend directory:
   ```bash
   cd admin-ui
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Development

Start the development server with Hot Module Replacement (HMR):
```bash
npx quasar dev
```
The development server is configured to proxy API requests to `http://localhost:8849/api/*` (see `quasar.config.js`). Ensure the C++ backend is running during development.

## Production Build

To create an optimized production bundle:
```bash
npx quasar build
```
The output will be generated in the `dist/spa` directory.

## Backend Integration

The Drogon backend can serve this frontend as a collection of static files. To integrate the build into the microservice:

1. **Build the frontend**: Run `npx quasar build` as shown above.
2. **Move files** (optional): Copy the contents of `admin-ui/dist/spa` to the `public/html` directory of the backend project.
3. **Configure Drogon**: In your `config.json` (or via environment variables), ensure the static file paths are correctly set:

```json
{
  "drogon": {
    "static_file_path": [
      {
        "path": "/home/user/Drogon_Auth/public/html",
        "default_path": "index.html",
        "alias": "/"
      }
    ],
    "server": {
      "port": 8849
    }
  }
}
```

Once configured, accessing `http://localhost:8849` will serve the Admin UI directly from the C++ service.

## Security Note

- **Cookies**: The application uses `JSESSIONID` cookies with `HttpOnly` and `SameSite` flags.
- **MFA**: If 2FA is enabled for an account, the UI automatically transitions to the TOTP verification screen after a successful password check.
- **Persistence**: Authentication state is managed via **Pinia** and verified against the backend's `/me` endpoint on every route change.
