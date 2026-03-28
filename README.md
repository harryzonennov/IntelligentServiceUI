# IntelligentServiceUI — Frontend

Vue 3 + Vite frontend for IntelligentPlatform, migrated from ThorSalesDistributionUI (Vue 2 + jQuery static MPA).

## Stack

| Tool | Version |
|------|---------|
| Vue | 3.x (Composition API, `<script setup>`) |
| Vite | 5.x |
| TypeScript | 5.6 |
| Vue Router | 4.x |
| Pinia | 2.x (state management) |
| Element Plus | 2.x (UI library) |
| Axios | 1.x |
| SCSS | via sass |

## Prerequisites

Node.js 20+. If not installed system-wide:

```bash
# Node 20 tarball is already extracted at:
export PATH="/Users/I043125/SAPDevelop/tools/node-v20.18.0-darwin-arm64/bin:$PATH"
```

Add that export to your shell profile (`~/.zshrc`) to make it permanent.

## Running Locally

```bash
cd /Users/I043125/work2/IntelligentServiceUI
export PATH="/Users/I043125/SAPDevelop/tools/node-v20.18.0-darwin-arm64/bin:$PATH"

# Install dependencies (first time only)
npm install

# Start dev server (http://localhost:3000)
npm run dev
```

The dev server proxies `/api/*` to `http://localhost:8080`, so the backend must be running. See the backend README for startup instructions.

## Building for Production

```bash
npm run build    # Output: dist/
npm run preview  # Preview the built output locally
```

## Project Structure

```
src/
├── api/
│   ├── http.ts          # Axios instance with JWT interceptor
│   ├── auth.ts          # Login API
│   └── modules.ts       # REST API helpers for all backend modules
├── assets/styles/
│   └── main.scss        # Global styles
├── components/common/
│   ├── AppLayout.vue    # Sidebar + header shell (authenticated pages)
│   └── DocumentListView.vue  # Reusable list table component
├── router/
│   └── index.ts         # Vue Router 4 routes + auth guard
├── stores/
│   └── auth.ts          # Pinia auth store (JWT, login/logout)
└── views/
    ├── auth/LoginView.vue
    ├── DashboardView.vue
    ├── platform/        # Employee, Organization list views
    ├── finance/         # FinAccount list view
    ├── logistics/       # PurchaseContract, PurchaseRequest, Inquiry,
    │                    #   InboundDelivery, OutboundDelivery list views
    ├── sales/           # SalesContract, SalesReturnOrder list views
    └── production/      # ProductionOrder, ProductionPlan list views
```

## Authentication

Login at `/login` with your backend credentials:
- User ID: `i00101`
- Client: `001`
- Password: `654321` (or as configured in DB)

JWT token is stored in `localStorage` and automatically attached to every API request.

## Adding a New List View

1. Add an API entry in `src/api/modules.ts` (one line using `listApi`)
2. Create `src/views/<module>/<Entity>ListView.vue` (copy any existing list view)
3. Add route in `src/router/index.ts`
4. Add menu item in `src/components/common/AppLayout.vue`
