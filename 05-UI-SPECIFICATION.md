# UI/UX Specification: Foundry
## Version 1.0

**Document ID:** 05-UI-SPECIFICATION  
**Created:** 2026-02-02  
**Agent:** Agent 5 (UI/UX Specification v35)  
**Framework:** Agent Specification Framework v2.1  
**Constitution:** Inherited from Agent 0 v4.6  
**Status:** ACTIVE  
**Deployment Target:** Replit (Single Container, PostgreSQL via Neon)

---

## INHERITED CONSTITUTION

This UI specification inherits **Agent 0: Agent Constitution v4.6**. Reference Constitution for:
- ErrorBoundary requirements (Section C)
- Single-file output mandate (Section U)
- Tiered prevention model (Section W)
- Health endpoint UI integration (Section C)
- Auth token storage (Section C)
- Port configuration UI (Section C, D)

Changes to global conventions require `AR-### CHANGE_REQUEST` in Assumption Register.

---

## TABLE OF CONTENTS

1. [UI Page Summary](#1-ui-page-summary)
2. [Design System & Foundations](#2-design-system--foundations)
3. [Page Inventory (Authoritative List)](#3-page-inventory-authoritative-list)
4. [User Flows & Navigation](#4-user-flows--navigation)
5. [Page-Level Specifications](#5-page-level-specifications)
6. [Component Library](#6-component-library)
7. [Mandatory UI Components](#7-mandatory-ui-components)
8. [Machine-Readable Routes-Pages Manifest](#8-machine-readable-routes-pages-manifest)
9. [Verification Commands](#9-verification-commands)

---

## 1. UI PAGE SUMMARY

### Total Page Count: 17 Pages

**Authentication Pages:** 3
- LoginPage.tsx
- RegisterPage.tsx
- AcceptInvitePage.tsx

**Project Management Pages:** 5
- ProjectsListPage.tsx
- CreateProjectPage.tsx
- ProjectDetailPage.tsx
- ProjectSettingsPage.tsx
- ProjectDatasetsPage.tsx

**Dataset Pages:** 3
- DatasetDetailPage.tsx
- DatasetPreviewPage.tsx
- DatasetExportPage.tsx

**Data Sources Pages:** 2
- SourcesListPage.tsx
- CreateSourcePage.tsx

**Organization Pages:** 4
- OrganizationSettingsPage.tsx
- TeamMembersPage.tsx
- InvitationsPage.tsx
- BillingPage.tsx

**Dashboard:** 1
- DashboardPage.tsx

### Verification Command

```bash
# Verify exact page count matches specification
find client/src/pages -name "*.tsx" -type f | wc -l
# Expected output: 17
```

### Route-Page Parity

All routes MUST map to exact page components (no placeholders):

```bash
# Verify no placeholder pages in routing
grep -r "element={<.*Page" client/src/App.tsx | grep -v "^//"
# Each route must reference a real page component imported at top
```

---

## 2. DESIGN SYSTEM & FOUNDATIONS

### 2.1 Technology Stack

| Layer | Technology | Version | Rationale |
|-------|-----------|---------|-----------|
| Framework | React | 18.x | Modern hooks, concurrent features |
| TypeScript | TypeScript | 5.x | Type safety, developer experience |
| Styling | Tailwind CSS | 3.x | Utility-first, rapid development |
| UI Components | shadcn/ui | Latest | Accessible, customizable components |
| Icons | lucide-react | Latest | Consistent icon system |
| Routing | React Router | 6.x | Declarative routing |
| State | React Context | Built-in | Simple global state |
| Forms | React Hook Form | Latest | Performance, validation |
| HTTP Client | Axios | Latest | Interceptors, error handling |

**Rationale:** Stack chosen for rapid development, type safety, and production readiness per ADR-003 (Frontend Stack Selection).

### 2.2 Color Palette

```typescript
// Primary Brand Colors
const colors = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',  // Main brand color
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#0c4a6e',
  },
  
  // Neutral Grays
  neutral: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  
  // Semantic Colors
  success: '#10b981',  // Green for successful operations
  warning: '#f59e0b',  // Amber for warnings
  error: '#ef4444',    // Red for errors
  info: '#3b82f6',     // Blue for informational
};
```

### 2.3 Typography

```typescript
const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
  },
  
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
};
```

### 2.4 Spacing System

Uses Tailwind's default 4px-based spacing scale:
- `p-4` = 16px padding
- `m-6` = 24px margin
- `gap-8` = 32px gap

Standard layout spacing:
- Page container padding: `p-6` (24px)
- Section spacing: `space-y-8` (32px vertical)
- Card padding: `p-6` (24px)
- Form field spacing: `space-y-4` (16px)

### 2.4.1 Folder Structure Policy

**POLICY: FLEXIBLE**

Pages can be organized for logical grouping while ensuring all pages exist. The following structure is recommended but not strictly enforced:

```
client/src/pages/
├── auth/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   └── AcceptInvitePage.tsx
├── dashboard/
│   └── DashboardPage.tsx
├── projects/
│   ├── ProjectsListPage.tsx
│   ├── CreateProjectPage.tsx
│   ├── ProjectDetailPage.tsx
│   ├── ProjectSettingsPage.tsx
│   └── ProjectDatasetsPage.tsx
├── datasets/
│   ├── DatasetDetailPage.tsx
│   ├── DatasetPreviewPage.tsx
│   └── DatasetExportPage.tsx
├── sources/
│   ├── SourcesListPage.tsx
│   └── CreateSourcePage.tsx
└── organization/
    ├── OrganizationSettingsPage.tsx
    ├── TeamMembersPage.tsx
    ├── InvitationsPage.tsx
    └── BillingPage.tsx
```

**Alternative:** Pages may be consolidated under fewer directories (e.g., all under `projects/`) as long as all 17 pages exist.

### 2.4.2 Page Verification Commands

**For FLEXIBLE structure:**

```bash
# Verify all 17 pages exist (any location)
for page in LoginPage RegisterPage AcceptInvitePage DashboardPage \
            ProjectsListPage CreateProjectPage ProjectDetailPage ProjectSettingsPage ProjectDatasetsPage \
            DatasetDetailPage DatasetPreviewPage DatasetExportPage \
            SourcesListPage CreateSourcePage \
            OrganizationSettingsPage TeamMembersPage InvitationsPage BillingPage; do
  find client/src/pages -name "${page}.tsx" -type f || echo "MISSING: ${page}.tsx"
done
```

**For STRICT structure (if policy changed):**

```bash
# Verify exact folder paths match specification
test -f client/src/pages/auth/LoginPage.tsx || echo "FAIL: auth/LoginPage.tsx"
test -f client/src/pages/auth/RegisterPage.tsx || echo "FAIL: auth/RegisterPage.tsx"
test -f client/src/pages/auth/AcceptInvitePage.tsx || echo "FAIL: auth/AcceptInvitePage.tsx"
test -f client/src/pages/dashboard/DashboardPage.tsx || echo "FAIL: dashboard/DashboardPage.tsx"
test -f client/src/pages/projects/ProjectsListPage.tsx || echo "FAIL: projects/ProjectsListPage.tsx"
test -f client/src/pages/projects/CreateProjectPage.tsx || echo "FAIL: projects/CreateProjectPage.tsx"
test -f client/src/pages/projects/ProjectDetailPage.tsx || echo "FAIL: projects/ProjectDetailPage.tsx"
test -f client/src/pages/projects/ProjectSettingsPage.tsx || echo "FAIL: projects/ProjectSettingsPage.tsx"
test -f client/src/pages/projects/ProjectDatasetsPage.tsx || echo "FAIL: projects/ProjectDatasetsPage.tsx"
test -f client/src/pages/datasets/DatasetDetailPage.tsx || echo "FAIL: datasets/DatasetDetailPage.tsx"
test -f client/src/pages/datasets/DatasetPreviewPage.tsx || echo "FAIL: datasets/DatasetPreviewPage.tsx"
test -f client/src/pages/datasets/DatasetExportPage.tsx || echo "FAIL: datasets/DatasetExportPage.tsx"
test -f client/src/pages/sources/SourcesListPage.tsx || echo "FAIL: sources/SourcesListPage.tsx"
test -f client/src/pages/sources/CreateSourcePage.tsx || echo "FAIL: sources/CreateSourcePage.tsx"
test -f client/src/pages/organization/OrganizationSettingsPage.tsx || echo "FAIL: organization/OrganizationSettingsPage.tsx"
test -f client/src/pages/organization/TeamMembersPage.tsx || echo "FAIL: organization/TeamMembersPage.tsx"
test -f client/src/pages/organization/InvitationsPage.tsx || echo "FAIL: organization/InvitationsPage.tsx"
test -f client/src/pages/organization/BillingPage.tsx || echo "FAIL: organization/BillingPage.tsx"
```

### 2.5 Mandatory Infrastructure Components

#### 2.5.1 ErrorBoundary (CRITICAL - BLOCKING)

**Status:** **BLOCKING** - Build STOPS in Phase 0.7d if not created properly

**Failure Scenarios Without ErrorBoundary:**
1. **Blank Screen:** Any React component error crashes entire app
2. **No Recovery:** Users must manually refresh browser
3. **No Visibility:** Errors occur silently without logging
4. **Complete Failure:** One component breaks entire application

**Requirements:**
- **MUST** be implemented as CLASS component (not functional)
- **MUST** include `getDerivedStateFromError` static method
- **MUST** include `componentDidCatch` lifecycle method
- **MUST** wrap entire `<App />` component in main.tsx or App.tsx
- **MUST** provide fallback UI with refresh button
- **SHOULD** log errors to console/monitoring service

#### 2.5.2 ErrorBoundary Implementation (BLOCKING)

**Build Enforcement:** Build Prompt v24 Step 0.7d creates `verify-error-boundary.sh` script that runs and BLOCKS build if:
- ErrorBoundary component does not exist
- ErrorBoundary is not a class component
- Required methods are missing
- App is not wrapped in ErrorBoundary

**File:** `client/src/components/ErrorBoundary.tsx`

```typescript
import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so next render shows fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error to console or monitoring service
    console.error('ErrorBoundary caught error:', error, errorInfo);
    
    // TODO: Send to error tracking service (Sentry, LogRocket, etc.)
    // errorTrackingService.logError(error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: undefined });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full bg-white shadow-lg rounded-lg p-8">
            <div className="text-center">
              <div className="text-red-500 text-6xl mb-4">⚠️</div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-gray-600 mb-6">
                We're sorry, but something unexpected happened. Please try refreshing the page.
              </p>
              {this.state.error && (
                <details className="text-left mb-6 bg-gray-50 p-4 rounded">
                  <summary className="cursor-pointer text-sm font-medium text-gray-700">
                    Error details
                  </summary>
                  <pre className="mt-2 text-xs text-gray-600 overflow-auto">
                    {this.state.error.toString()}
                  </pre>
                </details>
              )}
              <button
                onClick={this.handleReset}
                className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 transition-colors"
              >
                Return to Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
```

#### 2.5.3 ErrorBoundary Usage

**Option A: Wrap in main.tsx (Recommended)**

```typescript
// client/src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
```

**Option B: Wrap in App.tsx**

```typescript
// client/src/App.tsx
import ErrorBoundary from './components/ErrorBoundary';
import { BrowserRouter } from 'react-router-dom';
import Routes from './routes';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
```

#### 2.5.4 ErrorBoundary Implementation Checklist

**Phase 0 (Before Page Creation):**
1. ✓ Create `client/src/components/ErrorBoundary.tsx`
2. ✓ Implement as CLASS component (not functional)
3. ✓ Add `getDerivedStateFromError` static method
4. ✓ Add `componentDidCatch` lifecycle method
5. ✓ Create fallback UI with error message
6. ✓ Add refresh/reset button
7. ✓ Wrap App in main.tsx or App.tsx
8. ✓ Test: Throw error in component, verify fallback shows
9. ✓ Test: Click refresh button, verify app recovers
10. ✓ Run verification script (Build Prompt v24 Step 0.7d)

**Quality Gates:**
- **Phase 0:** Script creation (Build Prompt v24)
- **Phase 1 Step 1:** Component creation (this checklist)
- **Phase 1 Step 7:** App wrapping (usage pattern)
- **Phase 1 End:** Verification script MUST pass

#### 2.5.5 ErrorBoundary Verification Commands

**Manual Verification:**

```bash
# 1. Check ErrorBoundary file exists
test -f client/src/components/ErrorBoundary.tsx && echo "PASS: ErrorBoundary exists" || echo "FAIL: ErrorBoundary missing"

# 2. Verify class component (not functional)
grep -q "class ErrorBoundary" client/src/components/ErrorBoundary.tsx && echo "PASS: Class component" || echo "FAIL: Not class component"

# 3. Verify getDerivedStateFromError exists
grep -q "getDerivedStateFromError" client/src/components/ErrorBoundary.tsx && echo "PASS: getDerivedStateFromError" || echo "FAIL: Missing method"

# 4. Verify componentDidCatch exists
grep -q "componentDidCatch" client/src/components/ErrorBoundary.tsx && echo "PASS: componentDidCatch" || echo "FAIL: Missing method"

# 5. Verify App is wrapped (check main.tsx or App.tsx)
grep -q "ErrorBoundary" client/src/main.tsx && echo "PASS: App wrapped in main.tsx" || \
grep -q "ErrorBoundary" client/src/App.tsx && echo "PASS: App wrapped in App.tsx" || \
echo "FAIL: App not wrapped in ErrorBoundary"
```

**Automated Verification:**
Build Prompt v24 Step 0.7d creates `verify-error-boundary.sh` script that runs all checks automatically and BLOCKS build if any fail.

#### 2.5.6 ErrorBoundary Testing

**Test Scenario: Trigger Error**

```typescript
// Create test component that throws error
function BuggyComponent() {
  throw new Error('Test error for ErrorBoundary');
  return <div>This will never render</div>;
}

// Add to any page temporarily to test ErrorBoundary
<BuggyComponent />
```

**Expected Behavior:**
1. Error thrown in component
2. ErrorBoundary catches error
3. Fallback UI displays with error message
4. Console logs error details
5. User can click "Return to Home" to recover
6. Application does not crash completely

#### 2.5.7 ErrorBoundary Common Mistakes

**❌ WRONG: Functional Component**
```typescript
// This will NOT work - ErrorBoundary must be class component
function ErrorBoundary({ children }) {
  // Functional components cannot use componentDidCatch
  return <>{children}</>;
}
```

**✓ CORRECT: Class Component**
```typescript
class ErrorBoundary extends Component<Props, State> {
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return <FallbackUI />;
    }
    return this.props.children;
  }
}
```

**❌ WRONG: Missing Required Methods**
```typescript
class ErrorBoundary extends Component {
  // Missing getDerivedStateFromError and componentDidCatch
  render() {
    return this.props.children;
  }
}
```

**✓ CORRECT: Both Methods Present**
```typescript
class ErrorBoundary extends Component {
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }
  
  render() {
    // ...
  }
}
```

**❌ WRONG: Not Wrapping App**
```typescript
// main.tsx - App not wrapped
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**✓ CORRECT: App Wrapped**
```typescript
// main.tsx - App properly wrapped
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
```

#### 2.5.8 ErrorBoundary Cross-References

**Architecture:** ADR-012 (Error Handling Strategy)  
**Implementation:** Agent 6 v52 Pattern 23 (ErrorBoundary Creation)  
**QA:** Agent 7 v48 (ErrorBoundary Verification)  
**Code Review:** Agent 8 v41 Pattern 51 (ErrorBoundary Audit)  
**Build:** Build Prompt v24 Step 0.7d (verify-error-boundary.sh)

**Enforcement Chain:**
1. **Specification (Agent 5):** Requires ErrorBoundary in Section 2.5
2. **Build Preparation (Build Prompt v24):** Creates verification script in Phase 0
3. **Implementation (Agent 6):** Creates component in Phase 1 Step 1
4. **Verification (Build Prompt v24):** Runs script in Phase 1 Step 7
5. **Blocking (Build Prompt v24):** Stops build if verification fails

**Quality Gates:**
- **Phase 0:** Script creation checkpoint
- **Phase 1 Step 1:** Component creation checkpoint
- **Phase 1 Step 7:** App wrapping checkpoint
- **Phase 1 End:** Verification checkpoint (BLOCKING)

**Without ErrorBoundary:** Application vulnerable to crashes, users see blank screens, no error recovery → **CRITICAL FAILURE**

**With ErrorBoundary:** Graceful error handling, user-friendly recovery UI, error logging → **PRODUCTION READY**

---

## 3. PAGE INVENTORY (AUTHORITATIVE LIST)

**Total Pages: 17**

| # | Page Name | File Path | Route | Auth Required | Purpose |
|---|-----------|-----------|-------|---------------|---------|
| 1 | LoginPage | client/src/pages/auth/LoginPage.tsx | /login | No | User authentication with email/password |
| 2 | RegisterPage | client/src/pages/auth/RegisterPage.tsx | /register | No | New user registration |
| 3 | AcceptInvitePage | client/src/pages/auth/AcceptInvitePage.tsx | /accept-invitation/:token | No | Team member invitation acceptance |
| 4 | DashboardPage | client/src/pages/dashboard/DashboardPage.tsx | / | Yes | Organization overview and metrics |
| 5 | ProjectsListPage | client/src/pages/projects/ProjectsListPage.tsx | /projects | Yes | All projects in organization |
| 6 | CreateProjectPage | client/src/pages/projects/CreateProjectPage.tsx | /projects/new | Yes | Create new data preparation project |
| 7 | ProjectDetailPage | client/src/pages/projects/ProjectDetailPage.tsx | /projects/:id | Yes | Project overview with recent activity |
| 8 | ProjectSettingsPage | client/src/pages/projects/ProjectSettingsPage.tsx | /projects/:id/settings | Yes | Project configuration and metadata |
| 9 | ProjectDatasetsPage | client/src/pages/projects/ProjectDatasetsPage.tsx | /projects/:id/datasets | Yes | Datasets within specific project |
| 10 | DatasetDetailPage | client/src/pages/datasets/DatasetDetailPage.tsx | /datasets/:id | Yes | Dataset details and statistics |
| 11 | DatasetPreviewPage | client/src/pages/datasets/DatasetPreviewPage.tsx | /datasets/:id/preview | Yes | Preview dataset records before export |
| 12 | DatasetExportPage | client/src/pages/datasets/DatasetExportPage.tsx | /datasets/:id/export | Yes | Export configuration and download |
| 13 | SourcesListPage | client/src/pages/sources/SourcesListPage.tsx | /sources | Yes | All data sources in organization |
| 14 | CreateSourcePage | client/src/pages/sources/CreateSourcePage.tsx | /sources/new | Yes | Connect new data source |
| 15 | OrganizationSettingsPage | client/src/pages/organization/OrganizationSettingsPage.tsx | /settings/organization | Yes | Organization profile settings |
| 16 | TeamMembersPage | client/src/pages/organization/TeamMembersPage.tsx | /settings/team | Yes | Team member management |
| 17 | InvitationsPage | client/src/pages/organization/InvitationsPage.tsx | /settings/invitations | Yes | Pending invitation management |
| 18 | BillingPage | client/src/pages/organization/BillingPage.tsx | /settings/billing | Yes | Subscription and billing |

**Verification:**

```bash
# Verify page count
find client/src/pages -name "*.tsx" -type f | wc -l
# Expected: 17

# Verify each page exists
for page in LoginPage RegisterPage AcceptInvitePage DashboardPage \
            ProjectsListPage CreateProjectPage ProjectDetailPage ProjectSettingsPage ProjectDatasetsPage \
            DatasetDetailPage DatasetPreviewPage DatasetExportPage \
            SourcesListPage CreateSourcePage \
            OrganizationSettingsPage TeamMembersPage InvitationsPage BillingPage; do
  find client/src/pages -name "${page}.tsx" || echo "MISSING: ${page}"
done
```

---

## 4. USER FLOWS & NAVIGATION

### 4.1 Primary User Journey

```
1. User Registration/Login
   ├→ User visits /login
   ├→ Enters credentials OR clicks "Sign up"
   ├→ On registration: Creates account + organization
   └→ Redirects to /dashboard

2. Create Project
   ├→ From /dashboard or /projects, clicks "New Project"
   ├→ Fills project name, description
   ├→ Submits → Redirects to /projects/:id
   └→ Project created in organization

3. Add Data Source
   ├→ From /projects/:id, clicks "Add Source"
   ├→ OR navigates to /sources/new
   ├→ Chooses source type (file upload or API connector)
   ├→ Configures connection details
   └→ Source created and linked to project

4. Process Data
   ├→ From /projects/:id, source appears in list
   ├→ Clicks "Process" or "Configure"
   ├→ Sets de-identification rules
   ├→ Previews transformations
   └→ Triggers processing job

5. Review and Export
   ├→ Processing completes → Dataset created
   ├→ Navigates to /datasets/:id
   ├→ Reviews statistics and preview
   ├→ Clicks "Export" → /datasets/:id/export
   ├→ Chooses format (JSONL, Q&A pairs, JSON)
   └→ Downloads file
```

### 4.2 Navigation Structure

**Main Navigation (Sidebar - Always Visible for Authenticated Users)**

```
┌─────────────────────────────┐
│  FOUNDRY                    │
├─────────────────────────────┤
│  📊 Dashboard               │
│  📁 Projects                │
│  🗃️ Sources                 │
│  ⚙️ Settings                │
│     ├─ Organization         │
│     ├─ Team                 │
│     ├─ Invitations          │
│     └─ Billing              │
└─────────────────────────────┘
```

**Project Detail Navigation (Tabs - Context-Specific)**

When viewing /projects/:id, show horizontal tabs:

```
┌────────────────────────────────────────────┐
│  Project: Customer Support Q&A             │
├────────────────────────────────────────────┤
│  [Overview] [Datasets] [Settings]          │
└────────────────────────────────────────────┘
```

**Dataset Detail Navigation (Tabs - Context-Specific)**

When viewing /datasets/:id, show horizontal tabs:

```
┌────────────────────────────────────────────┐
│  Dataset: Processed Tickets - Jan 2026    │
├────────────────────────────────────────────┤
│  [Details] [Preview] [Export]              │
└────────────────────────────────────────────┘
```

### 4.3 Navigation Component Requirements

#### Settings Navigation (3+ Pages)

**Component:** `SettingsNav.tsx`

**Location:** `client/src/components/navigation/SettingsNav.tsx`

**Path-to-Label Mapping:**

| Path | Label | Icon | Description |
|------|-------|------|-------------|
| /settings/organization | Organization | Building2 | Organization profile and settings |
| /settings/team | Team | Users | Team member management |
| /settings/invitations | Invitations | Mail | Pending invitations |
| /settings/billing | Billing | CreditCard | Subscription and billing |

**Implementation:**

```typescript
import { Link, useLocation } from 'react-router-dom';
import { Building2, Users, Mail, CreditCard } from 'lucide-react';

const settingsRoutes = [
  { path: '/settings/organization', label: 'Organization', icon: Building2 },
  { path: '/settings/team', label: 'Team', icon: Users },
  { path: '/settings/invitations', label: 'Invitations', icon: Mail },
  { path: '/settings/billing', label: 'Billing', icon: CreditCard },
];

export default function SettingsNav() {
  const location = useLocation();
  
  return (
    <nav className="flex space-x-4 border-b border-gray-200 mb-6">
      {settingsRoutes.map(({ path, label, icon: Icon }) => {
        const isActive = location.pathname === path;
        return (
          <Link
            key={path}
            to={path}
            className={`
              flex items-center gap-2 px-4 py-2 border-b-2 transition-colors
              ${isActive 
                ? 'border-primary-600 text-primary-600' 
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'}
            `}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
```

**Role-Based Visibility:**
- All settings pages require authentication
- Billing page visible only to admin role
- Team and Invitations require admin or member role

**Usage in Pages:**

```typescript
// OrganizationSettingsPage.tsx, TeamMembersPage.tsx, InvitationsPage.tsx, BillingPage.tsx
import SettingsNav from '@/components/navigation/SettingsNav';

export default function OrganizationSettingsPage() {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      <SettingsNav />
      {/* Page content */}
    </div>
  );
}
```

#### Project Detail Navigation (3 Pages)

**Component:** `ProjectNav.tsx`

**Location:** `client/src/components/navigation/ProjectNav.tsx`

**Path-to-Label Mapping:**

| Path | Label | Icon | Description |
|------|-------|------|-------------|
| /projects/:id | Overview | LayoutDashboard | Project dashboard |
| /projects/:id/datasets | Datasets | Database | Project datasets |
| /projects/:id/settings | Settings | Settings | Project settings |

**Implementation:**

```typescript
import { Link, useLocation, useParams } from 'react-router-dom';
import { LayoutDashboard, Database, Settings } from 'lucide-react';

export default function ProjectNav() {
  const location = useLocation();
  const { id } = useParams();
  
  const routes = [
    { path: `/projects/${id}`, label: 'Overview', icon: LayoutDashboard },
    { path: `/projects/${id}/datasets`, label: 'Datasets', icon: Database },
    { path: `/projects/${id}/settings`, label: 'Settings', icon: Settings },
  ];
  
  return (
    <nav className="flex space-x-4 border-b border-gray-200 mb-6">
      {routes.map(({ path, label, icon: Icon }) => {
        const isActive = location.pathname === path;
        return (
          <Link
            key={path}
            to={path}
            className={`
              flex items-center gap-2 px-4 py-2 border-b-2 transition-colors
              ${isActive 
                ? 'border-primary-600 text-primary-600' 
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'}
            `}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
```

#### Dataset Detail Navigation (3 Pages)

**Component:** `DatasetNav.tsx`

**Location:** `client/src/components/navigation/DatasetNav.tsx`

**Path-to-Label Mapping:**

| Path | Label | Icon | Description |
|------|-------|------|-------------|
| /datasets/:id | Details | Info | Dataset metadata |
| /datasets/:id/preview | Preview | Eye | Dataset preview |
| /datasets/:id/export | Export | Download | Export dataset |

**Implementation:**

```typescript
import { Link, useLocation, useParams } from 'react-router-dom';
import { Info, Eye, Download } from 'lucide-react';

export default function DatasetNav() {
  const location = useLocation();
  const { id } = useParams();
  
  const routes = [
    { path: `/datasets/${id}`, label: 'Details', icon: Info },
    { path: `/datasets/${id}/preview`, label: 'Preview', icon: Eye },
    { path: `/datasets/${id}/export`, label: 'Export', icon: Download },
  ];
  
  return (
    <nav className="flex space-x-4 border-b border-gray-200 mb-6">
      {routes.map(({ path, label, icon: Icon }) => {
        const isActive = location.pathname === path;
        return (
          <Link
            key={path}
            to={path}
            className={`
              flex items-center gap-2 px-4 py-2 border-b-2 transition-colors
              ${isActive 
                ? 'border-primary-600 text-primary-600' 
                : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'}
            `}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
```

**Verification:**

```bash
# Verify navigation components exist
test -f client/src/components/navigation/SettingsNav.tsx && echo "PASS: SettingsNav" || echo "FAIL: SettingsNav missing"
test -f client/src/components/navigation/ProjectNav.tsx && echo "PASS: ProjectNav" || echo "FAIL: ProjectNav missing"
test -f client/src/components/navigation/DatasetNav.tsx && echo "PASS: DatasetNav" || echo "FAIL: DatasetNav missing"

# Verify navigation imported in pages
grep -l "SettingsNav" client/src/pages/organization/*.tsx | wc -l
# Expected: 4 (all settings pages)

grep -l "ProjectNav" client/src/pages/projects/Project*.tsx | wc -l
# Expected: 3 (ProjectDetailPage, ProjectDatasetsPage, ProjectSettingsPage)

grep -l "DatasetNav" client/src/pages/datasets/Dataset*.tsx | wc -l
# Expected: 3 (DatasetDetailPage, DatasetPreviewPage, DatasetExportPage)
```

---

## 5. PAGE-LEVEL SPECIFICATIONS

### 5.1 Authentication Pages

#### 5.1.1 LoginPage

**Route:** `/login`  
**Auth Required:** No  
**File:** `client/src/pages/auth/LoginPage.tsx`

**Purpose:**  
User authentication with email and password. Redirects to dashboard on success.

**UI Elements:**
- Email input (type="email", required)
- Password input (type="password", required)
- "Remember me" checkbox
- "Login" button (primary)
- "Forgot password?" link
- "Don't have an account? Sign up" link

**Validation:**
- Email format validation
- Password minimum 8 characters
- Display error message on invalid credentials

**API Calls:**
- `POST /api/auth/login` - Authentication

**Success Flow:**
1. User submits credentials
2. API validates and returns tokens + user data
3. Store tokens in localStorage
4. Update AuthContext with user data
5. Redirect to `/dashboard`

**Error Handling:**
- Invalid credentials: Display "Invalid email or password"
- Network error: Display "Unable to connect. Please try again."
- Rate limiting: Display "Too many attempts. Please try again later."

---

#### 5.1.2 RegisterPage

**Route:** `/register`  
**Auth Required:** No  
**File:** `client/src/pages/auth/RegisterPage.tsx`

**Purpose:**  
New user registration with organization creation.

**UI Elements:**
- Full name input (required)
- Email input (type="email", required)
- Password input (type="password", required, min 8 chars)
- Confirm password input (must match)
- Organization name input (required)
- "Create Account" button (primary)
- "Already have an account? Login" link

**Validation:**
- Email format and uniqueness
- Password strength (min 8 chars, 1 uppercase, 1 number)
- Password confirmation match
- Organization name required

**API Calls:**
- `POST /api/auth/register` - User and organization creation

**Success Flow:**
1. User submits registration form
2. API creates user and organization
3. API returns tokens + user data
4. Store tokens in localStorage
5. Update AuthContext
6. Redirect to `/dashboard`

**Error Handling:**
- Email already exists: Display "This email is already registered"
- Weak password: Display strength requirements
- Network error: Display retry message

---

#### 5.1.3 AcceptInvitePage

**Route:** `/accept-invitation/:token`  
**Auth Required:** No  
**File:** `client/src/pages/auth/AcceptInvitePage.tsx`

**Purpose:**  
Team member invitation acceptance with account creation or login.

**UI States:**

**State 1: Loading (Initial)**
- Verify token with API
- Show loading spinner
- Display "Verifying invitation..."

**State 2: Valid Token - New User**
- Show invitation details (organization name, inviter)
- Display registration form:
  - Full name input (required)
  - Email input (pre-filled, read-only)
  - Password input (required, min 8 chars)
  - Confirm password input (must match)
  - "Accept Invitation" button (primary)

**State 3: Valid Token - Existing User**
- Show invitation details
- Display message: "You already have an account. Login to accept this invitation."
- "Login" button → Redirects to /login with returnUrl

**State 4: Invalid/Expired Token**
- Display error message: "This invitation is invalid or has expired"
- "Return to Login" button

**API Calls:**
- `GET /api/invitations/verify/:token` - Verify token validity
- `POST /api/invitations/accept/:token` - Accept and create account

**Success Flow (New User):**
1. Token verified successfully
2. User fills registration form
3. Submits acceptance
4. API creates user account and links to organization
5. Returns tokens + user data
6. Store tokens, update AuthContext
7. Redirect to `/dashboard`

**Success Flow (Existing User):**
1. Token verified, email matches existing user
2. User clicks "Login"
3. After login, invitation automatically accepted
4. Redirect to `/dashboard`

**Error Handling:**
- Invalid token: Show error state
- Expired token: Show error state with contact support link
- Registration errors: Display validation messages

---

### 5.2 Dashboard Page

#### 5.2.1 DashboardPage

**Route:** `/`  
**Auth Required:** Yes  
**File:** `client/src/pages/dashboard/DashboardPage.tsx`

**Purpose:**  
Organization overview showing key metrics, recent activity, and quick actions.

**Layout Sections:**

**1. Header**
- Page title: "Dashboard"
- Organization name subtitle
- "New Project" button (primary, top-right)

**2. Metrics Cards (4-column grid)**

| Metric | API Source | Icon |
|--------|-----------|------|
| Total Projects | Count of projects | FolderOpen |
| Active Datasets | Count of datasets with status="ready" | Database |
| Data Sources | Count of sources | Server |
| Total Records | Sum of dataset record counts | FileText |

**3. Recent Projects (Table)**

Columns:
- Project Name (link to /projects/:id)
- Created Date (relative time, e.g., "2 days ago")
- Datasets Count
- Last Activity (relative time)
- Status badge (Active/Archived)

Actions:
- Click row → Navigate to /projects/:id
- "View All Projects" link → Navigate to /projects

**4. Quick Actions (Card)**
- "Create New Project" button
- "Connect Data Source" button
- "View Documentation" link (external)

**API Calls:**
- `GET /api/projects?limit=5&sort=-updatedAt` - Recent projects
- `GET /api/datasets?status=ready` - Active datasets count
- `GET /api/sources` - Sources count
- `GET /api/organizations/current/stats` - Aggregated metrics

**Data Dependencies:**
- User must be authenticated
- Organization context available

**Responsive Behavior:**
- Desktop (≥1024px): 4-column metrics, full table
- Tablet (768-1023px): 2-column metrics, scrollable table
- Mobile (<768px): 1-column metrics, card-style projects

---

### 5.3 Project Pages

#### 5.3.1 ProjectsListPage

**Route:** `/projects`  
**Auth Required:** Yes  
**File:** `client/src/pages/projects/ProjectsListPage.tsx`

**Purpose:**  
Display all projects in organization with filtering and search.

**Layout:**

**Header:**
- Page title: "Projects"
- Search input (placeholder: "Search projects...")
- Filter dropdown (Status: All/Active/Archived)
- "New Project" button (primary)

**Projects Grid:**
- Card layout (3 columns on desktop, 2 on tablet, 1 on mobile)
- Each card shows:
  - Project name (bold, clickable)
  - Description (2 lines max, truncated)
  - Created date
  - Datasets count badge
  - Sources count badge
  - Status badge (Active/Archived)
  - Actions menu (Edit, Archive, Delete)

**Empty State:**
- Show when no projects exist
- Icon: FolderOpen
- Message: "No projects yet"
- Description: "Create your first project to start preparing data for AI"
- "Create Project" button (primary)

**API Calls:**
- `GET /api/projects?search=&status=` - Fetch projects with filters

**Interactions:**
- Click card → Navigate to /projects/:id
- Search input → Debounced search (300ms)
- Filter change → Immediate refetch
- "New Project" → Navigate to /projects/new

---

#### 5.3.2 CreateProjectPage

**Route:** `/projects/new`  
**Auth Required:** Yes  
**File:** `client/src/pages/projects/CreateProjectPage.tsx`

**Purpose:**  
Create new data preparation project.

**Form Fields:**

1. **Project Name** (required)
   - Input type: text
   - Placeholder: "Customer Support Q&A Dataset"
   - Max length: 100 characters
   - Validation: Required, min 3 characters

2. **Description** (optional)
   - Input type: textarea
   - Placeholder: "Describe the purpose of this project..."
   - Rows: 4
   - Max length: 500 characters

3. **Initial Data Source** (optional)
   - Radio group:
     - "Add later" (default selected)
     - "Upload file now"
     - "Connect API source"
   
   **If "Upload file now" selected:**
   - Show file upload component
   - Accepted formats: CSV, Excel (.xlsx), JSON
   - Max file size: 50MB
   
   **If "Connect API source" selected:**
   - Show source type dropdown
   - Options: Teamwork Desk
   - Show configuration fields based on selection

**Actions:**
- "Cancel" button (secondary) → Navigate to /projects
- "Create Project" button (primary) → Submit form

**API Calls:**
- `POST /api/projects` - Create project
- If file uploaded: `POST /api/sources` with multipart/form-data

**Success Flow:**
1. Validate form inputs
2. Create project via API
3. If source provided, create source and link to project
4. Show success toast: "Project created successfully"
5. Redirect to /projects/:id (new project detail)

**Error Handling:**
- Validation errors: Display inline under fields
- API errors: Display error toast with retry button
- File upload errors: Display error under file input

---

#### 5.3.3 ProjectDetailPage

**Route:** `/projects/:id`  
**Auth Required:** Yes  
**File:** `client/src/pages/projects/ProjectDetailPage.tsx`

**Purpose:**  
Project overview with recent activity and quick access to resources.

**Layout:**

**Header:**
- Project name (editable inline on click)
- Project description
- ProjectNav tabs component
- "Add Source" button (primary, top-right)

**Content Sections:**

**1. Statistics Cards (3-column grid)**

| Metric | API Source |
|--------|-----------|
| Data Sources | Count of sources linked to project |
| Datasets Generated | Count of datasets in project |
| Total Records | Sum of records across all datasets |

**2. Data Sources (Table)**

Columns:
- Source Name (clickable)
- Type (File Upload, API Connector)
- Status (Connected, Processing, Error)
- Last Synced (relative time)
- Records Count
- Actions (Configure, Refresh, Remove)

Empty state:
- Icon: Server
- Message: "No data sources yet"
- "Add Source" button

**3. Recent Datasets (Table)**

Columns:
- Dataset Name (clickable → /datasets/:id)
- Created Date (relative time)
- Records Count
- Status (Processing, Ready, Error)
- Size (file size)
- Actions (Preview, Export, Delete)

Empty state:
- Icon: Database
- Message: "No datasets generated yet"
- Description: "Process a data source to generate your first dataset"

**API Calls:**
- `GET /api/projects/:id` - Project details
- `GET /api/projects/:id/sources` - Sources in project
- `GET /api/projects/:id/datasets` - Datasets in project
- `GET /api/projects/:id/stats` - Project statistics

**Interactions:**
- Click source name → Opens source configuration modal
- Click dataset name → Navigate to /datasets/:id
- "Add Source" → Navigate to /sources/new?projectId=:id
- "Configure" action → Opens source settings modal
- "Refresh" action → Triggers source data sync
- "Preview" action → Navigate to /datasets/:id/preview

---

#### 5.3.4 ProjectSettingsPage

**Route:** `/projects/:id/settings`  
**Auth Required:** Yes  
**File:** `client/src/pages/projects/ProjectSettingsPage.tsx`

**Purpose:**  
Configure project metadata and settings.

**Layout:**

**Header:**
- Project name
- ProjectNav tabs component

**Form Sections:**

**1. Project Information**

Fields:
- Project Name (text input, required)
- Description (textarea)
- Status (dropdown: Active/Archived)

**2. De-identification Settings**

Options:
- Default PII detection (checkbox, default: enabled)
- PII types to detect (multi-select):
  - Email addresses
  - Phone numbers
  - Person names
  - Credit card numbers
  - SSN/National IDs
- Replacement strategy (radio):
  - Tokenize (replace with tokens like PERSON_1, EMAIL_1)
  - Redact (replace with [REDACTED])
  - Hash (replace with SHA256 hash)

**3. Output Preferences**

Options:
- Default export format (dropdown: JSONL, JSON, Q&A Pairs)
- Include metadata in exports (checkbox)
- Compress exports (checkbox, default: true)

**4. Danger Zone**

Actions:
- Archive Project (button with confirmation)
- Delete Project (button with confirmation, permanent)

**Actions:**
- "Cancel" button (secondary) → Navigate to /projects/:id
- "Save Settings" button (primary) → Update project

**API Calls:**
- `GET /api/projects/:id` - Load current settings
- `PATCH /api/projects/:id` - Update settings
- `DELETE /api/projects/:id` - Delete project

**Validation:**
- Project name required, min 3 characters
- At least one PII type selected if detection enabled
- Confirmation required for archive/delete actions

**Confirmation Modals:**

**Archive Confirmation:**
- Title: "Archive this project?"
- Message: "Archived projects are read-only but can be restored later."
- "Cancel" button (secondary)
- "Archive" button (warning color)

**Delete Confirmation:**
- Title: "Delete this project?"
- Message: "This will permanently delete the project and all associated datasets. This action cannot be undone."
- Type-to-confirm: User must type project name to confirm
- "Cancel" button (secondary)
- "Delete Project" button (danger color, disabled until typed correctly)

---

#### 5.3.5 ProjectDatasetsPage

**Route:** `/projects/:id/datasets`  
**Auth Required:** Yes  
**File:** `client/src/pages/projects/ProjectDatasetsPage.tsx`

**Purpose:**  
View and manage all datasets within specific project.

**Layout:**

**Header:**
- Project name
- ProjectNav tabs component
- "Generate Dataset" button (primary)

**Filters Bar:**
- Search input (placeholder: "Search datasets...")
- Status filter (dropdown: All/Processing/Ready/Error)
- Sort by (dropdown: Newest/Oldest/Name A-Z/Name Z-A)

**Datasets Table:**

Columns:
- Dataset Name (clickable → /datasets/:id)
- Created (date + time)
- Source (name of source data)
- Records (count)
- Size (file size)
- Status (badge: Processing/Ready/Error)
- Actions (Preview, Export, Delete)

**Status Badges:**
- Processing: Yellow/amber with spinner icon
- Ready: Green with checkmark icon
- Error: Red with X icon

**Empty State:**
- Icon: Database
- Message: "No datasets in this project"
- Description: "Generate a dataset from one of your data sources"
- "Generate Dataset" button

**API Calls:**
- `GET /api/projects/:id` - Project details
- `GET /api/projects/:id/datasets?search=&status=&sort=` - Datasets with filters

**Interactions:**
- Click dataset name → Navigate to /datasets/:id
- "Preview" → Navigate to /datasets/:id/preview
- "Export" → Navigate to /datasets/:id/export
- "Delete" → Show confirmation modal, then DELETE /api/datasets/:id
- "Generate Dataset" → Show modal to select source and configure processing

**Generate Dataset Modal:**

Fields:
- Source selection (dropdown of project sources)
- Dataset name (text input, auto-generated default)
- Processing options:
  - Apply de-identification (checkbox, default: true)
  - Schema normalization (checkbox, default: true)

Actions:
- "Cancel" button
- "Generate" button → POST /api/datasets with configuration

---

### 5.4 Dataset Pages

#### 5.4.1 DatasetDetailPage

**Route:** `/datasets/:id`  
**Auth Required:** Yes  
**File:** `client/src/pages/datasets/DatasetDetailPage.tsx`

**Purpose:**  
Display dataset metadata, statistics, and quality metrics.

**Layout:**

**Header:**
- Dataset name (editable inline)
- Status badge (Processing/Ready/Error)
- DatasetNav tabs component
- "Export" button (primary, top-right)

**Content Sections:**

**1. Overview Cards (3-column grid)**

| Metric | Description |
|--------|-------------|
| Total Records | Count of records in dataset |
| File Size | Total size of dataset |
| Created Date | Date + time created |

**2. Source Information**

Display:
- Source name (link to source detail)
- Source type (File Upload/API Connector)
- Original file/endpoint
- Processing date

**3. Processing Summary**

Display:
- De-identification applied (Yes/No)
- PII types detected and replaced (list)
- Schema normalization (Yes/No)
- Records filtered out (count + reason)

**4. Schema Preview**

Display dataset schema:
- Field names (list)
- Data types
- Sample values (first 3)
- Null count per field

Format as table:
| Field Name | Type | Sample Values | Nulls |
|------------|------|---------------|-------|
| customer_message | string | "How do I...", "I need..." | 0 |
| agent_response | string | "To resolve...", "Thanks..." | 2 |

**5. Quality Metrics**

Display:
- Completeness score (percentage of non-null values)
- Duplicate records (count)
- Average field length (characters)
- Character encoding (UTF-8)

**API Calls:**
- `GET /api/datasets/:id` - Dataset details
- `GET /api/datasets/:id/schema` - Schema information
- `GET /api/datasets/:id/stats` - Quality metrics

**Interactions:**
- Click source name → Navigate to source configuration
- "Export" → Navigate to /datasets/:id/export

---

#### 5.4.2 DatasetPreviewPage

**Route:** `/datasets/:id/preview`  
**Auth Required:** Yes  
**File:** `client/src/pages/datasets/DatasetPreviewPage.tsx`

**Purpose:**  
Preview dataset records before export with filtering and search.

**Layout:**

**Header:**
- Dataset name
- DatasetNav tabs component
- "Export" button (primary)

**Controls Bar:**
- Search input (searches across all fields)
- Records per page (dropdown: 10/25/50/100)
- Download sample button (downloads first 100 records as CSV)

**Preview Table:**

Display dataset records in table format:
- Columns match dataset schema fields
- Rows show actual data
- Long text truncated with "..." (hover shows full text)
- Pagination controls at bottom

**Pagination:**
- Current page / Total pages
- "Previous" button
- Page number inputs/buttons
- "Next" button
- Total records count display

**Empty State:**
- Icon: FileText
- Message: "No records in this dataset"

**API Calls:**
- `GET /api/datasets/:id` - Dataset details
- `GET /api/datasets/:id/records?page=1&limit=25&search=` - Paginated records

**Interactions:**
- Search input → Debounced search (300ms), refetch with search param
- Change records per page → Refetch with new limit
- Click pagination → Fetch different page
- "Download sample" → GET /api/datasets/:id/sample
- "Export" → Navigate to /datasets/:id/export

**Responsive:**
- Desktop: Full table with horizontal scroll
- Mobile: Convert to card layout, stack fields vertically

---

#### 5.4.3 DatasetExportPage

**Route:** `/datasets/:id/export`  
**Auth Required:** Yes  
**File:** `client/src/pages/datasets/DatasetExportPage.tsx`

**Purpose:**  
Configure export format and download dataset.

**Layout:**

**Header:**
- Dataset name
- DatasetNav tabs component

**Export Configuration Form:**

**1. Format Selection (Radio Group)**

Options:
- **JSONL (JSON Lines)**
  - Description: "One JSON object per line. Recommended for AI training."
  - Icon: FileJson
  
- **JSON Array**
  - Description: "Standard JSON array format."
  - Icon: FileJson
  
- **Q&A Pairs**
  - Description: "Question-answer format for conversational AI."
  - Icon: MessageSquare
  - Additional field: Question column (dropdown)
  - Additional field: Answer column (dropdown)

**2. Options (Checkboxes)**

- Include metadata (dataset info header)
- Compress output (.gz)
- Split into chunks (with chunk size input if selected)

**3. Field Selection**

- "Include all fields" checkbox (default: checked)
- If unchecked: Show multi-select with all schema fields
- Allows partial export of specific columns

**4. Preview Section**

Shows sample of export format (first 3 records) based on selected configuration.

**Actions:**
- "Cancel" button → Navigate to /datasets/:id
- "Download" button (primary) → Triggers export and download

**Export Flow:**

1. User configures options
2. Clicks "Download"
3. API generates export file (may be async for large datasets)
4. File downloads automatically OR
5. If async: Show progress modal with status
6. When complete: Auto-download file

**API Calls:**
- `GET /api/datasets/:id` - Dataset details
- `POST /api/datasets/:id/export` - Request export with configuration
- If async: `GET /api/datasets/:id/export/:exportId/status` - Poll for completion
- When ready: `GET /api/datasets/:id/export/:exportId/download` - Download file

**Progress Modal (for large exports):**

Display:
- "Generating export..." title
- Progress bar (if API provides percentage)
- Status text: "Processing records..." / "Compressing file..." / "Ready to download"
- "Cancel" button (if export can be cancelled)

**Error Handling:**
- Configuration errors: Display inline validation
- Export generation errors: Show error modal with retry
- Download errors: Show error toast with retry button

---

### 5.5 Data Source Pages

#### 5.5.1 SourcesListPage

**Route:** `/sources`  
**Auth Required:** Yes  
**File:** `client/src/pages/sources/SourcesListPage.tsx`

**Purpose:**  
Display all data sources in organization with management actions.

**Layout:**

**Header:**
- Page title: "Data Sources"
- Search input
- Filter by type (dropdown: All/File Upload/API Connector)
- "Connect Source" button (primary)

**Sources Grid:**
- Card layout (3 columns desktop, 2 tablet, 1 mobile)
- Each card shows:
  - Source name (bold, clickable)
  - Type badge (File Upload / Teamwork Desk API)
  - Status indicator (Connected/Error with color dot)
  - Last synced (relative time)
  - Records count
  - Projects using this source (count)
  - Actions menu (Edit, Refresh, Delete)

**Source Type Icons:**
- File Upload: Upload icon
- Teamwork Desk: Server icon

**Empty State:**
- Icon: Server
- Message: "No data sources connected"
- Description: "Connect your first data source to start processing data"
- "Connect Source" button

**API Calls:**
- `GET /api/sources?search=&type=` - Fetch sources with filters

**Interactions:**
- Click card → Opens source detail modal/sheet
- Search → Debounced search (300ms)
- Filter → Immediate refetch
- "Connect Source" → Navigate to /sources/new
- "Edit" → Opens edit modal
- "Refresh" → POST /api/sources/:id/sync
- "Delete" → Confirmation modal → DELETE /api/sources/:id

---

#### 5.5.2 CreateSourcePage

**Route:** `/sources/new`  
**Auth Required:** Yes  
**File:** `client/src/pages/sources/CreateSourcePage.tsx`

**Purpose:**  
Connect new data source (file upload or API connector).

**Layout:**

**Step 1: Select Source Type**

Display large cards for each source type:

**File Upload Card:**
- Icon: Upload
- Title: "Upload File"
- Description: "Upload CSV, Excel, or JSON files"
- Supported formats: CSV, XLSX, JSON
- Max size: 50MB
- "Select" button

**Teamwork Desk API Card:**
- Icon: Server
- Title: "Teamwork Desk"
- Description: "Connect to Teamwork Desk API to import tickets"
- "Select" button

**Step 2: Configure Source** (shown after selection)

**If File Upload selected:**

Form fields:
- Source name (text input, auto-generated from filename, editable)
- File upload area (drag & drop or click to browse)
- Project assignment (dropdown of user's projects, optional)

File upload area states:
- Empty: "Drag and drop file here or click to browse"
- Uploading: Progress bar with percentage
- Complete: File name, size, "Change file" button

**If Teamwork Desk API selected:**

Form fields:
- Source name (text input, required)
- API key (password input, required)
- Desk URL (text input, placeholder: "yourdomain.teamwork.com")
- Project filter (optional, comma-separated project IDs)
- Project assignment (dropdown of user's projects, optional)

"Test Connection" button → Validates API credentials before saving

**Actions:**
- "Cancel" button → Navigate to /sources
- "Create Source" button (primary) → Submit configuration

**API Calls:**
- `POST /api/sources` - Create source
- If file upload: Uses multipart/form-data
- If API connector: `POST /api/sources/:id/test` for connection test

**Success Flow:**
1. User selects source type
2. Fills configuration form
3. For API: Tests connection (optional but recommended)
4. Submits form
5. API creates source
6. If file uploaded: Processing starts automatically
7. Show success toast: "Source created successfully"
8. Redirect to /sources OR /projects/:id if projectId in query params

**Error Handling:**
- File upload errors: Display under upload area
- API validation errors: Display inline under fields
- Connection test failures: Display error with details
- Creation errors: Show error toast

---

### 5.6 Organization/Settings Pages

#### 5.6.1 OrganizationSettingsPage

**Route:** `/settings/organization`  
**Auth Required:** Yes (admin only)  
**File:** `client/src/pages/organization/OrganizationSettingsPage.tsx`

**Purpose:**  
Manage organization profile and settings.

**Layout:**

**Header:**
- Page title: "Settings"
- SettingsNav tabs component

**Form Sections:**

**1. Organization Profile**

Fields:
- Organization name (text input, required)
- Description (textarea, optional)
- Industry (dropdown: Technology, Healthcare, Finance, etc.)
- Company size (dropdown: 1-10, 11-50, 51-200, 201-1000, 1000+)
- Website (URL input, optional)

**2. Contact Information**

Fields:
- Support email (email input)
- Billing email (email input)

**3. Regional Settings**

Fields:
- Timezone (searchable dropdown)
- Date format (dropdown: MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD)

**Actions:**
- "Cancel" button → Discard changes
- "Save Changes" button (primary) → Update organization

**API Calls:**
- `GET /api/organizations/current` - Load organization data
- `PATCH /api/organizations/current` - Update organization

**Validation:**
- Organization name required, min 2 characters
- Valid email formats
- Valid URL format for website

---

#### 5.6.2 TeamMembersPage

**Route:** `/settings/team`  
**Auth Required:** Yes (admin or member)  
**File:** `client/src/pages/organization/TeamMembersPage.tsx`

**Purpose:**  
View and manage team members, roles, and permissions.

**Layout:**

**Header:**
- Page title: "Settings"
- SettingsNav tabs component
- "Invite Member" button (primary, admin only)

**Members Table:**

Columns:
- Name (with avatar/initials)
- Email
- Role (badge: Admin/Member)
- Status (Active/Invited)
- Joined Date (relative time)
- Actions (Edit Role, Remove) - admin only

**Role Badges:**
- Admin: Blue badge with shield icon
- Member: Gray badge with user icon

**Status Indicators:**
- Active: Green dot
- Invited: Yellow dot with "Pending" text

**Empty State** (only if no members, should never happen):
- Message: "No team members"

**API Calls:**
- `GET /api/organizations/current/members` - Fetch team members

**Interactions (Admin Only):**
- "Invite Member" → Opens invite modal
- "Edit Role" → Opens role change modal
- "Remove" → Confirmation modal → DELETE /api/organizations/members/:userId

**Invite Member Modal:**

Fields:
- Email (email input, required)
- Role (radio: Admin/Member, default: Member)
- Personal message (textarea, optional)

Actions:
- "Cancel" button
- "Send Invitation" button → POST /api/invitations

**Edit Role Modal:**

Fields:
- Current role display
- New role (radio: Admin/Member)
- Confirmation checkbox: "I understand this will change member permissions"

Actions:
- "Cancel" button
- "Update Role" button → PATCH /api/organizations/members/:userId

**Remove Member Confirmation:**
- Title: "Remove team member?"
- Message: "This will revoke [Member Name]'s access to the organization."
- "Cancel" button
- "Remove Member" button (danger)

---

#### 5.6.3 InvitationsPage

**Route:** `/settings/invitations`  
**Auth Required:** Yes (admin only)  
**File:** `client/src/pages/organization/InvitationsPage.tsx`

**Purpose:**  
Manage pending team member invitations.

**Layout:**

**Header:**
- Page title: "Settings"
- SettingsNav tabs component
- "Invite Member" button (primary)

**Invitations Table:**

Columns:
- Email (invited user)
- Role (Admin/Member badge)
- Invited By (name of admin who sent)
- Sent Date (relative time)
- Status (Pending/Expired badge)
- Actions (Resend, Revoke)

**Status Badges:**
- Pending: Yellow with clock icon
- Expired: Red with X icon (if >7 days old)

**Empty State:**
- Icon: Mail
- Message: "No pending invitations"
- Description: "Invited team members will appear here until they accept"
- "Invite Member" button

**API Calls:**
- `GET /api/invitations` - Fetch pending invitations

**Interactions:**
- "Invite Member" → Opens same modal as TeamMembersPage
- "Resend" → POST /api/invitations/:id/resend
- "Revoke" → DELETE /api/invitations/:id with confirmation

**Resend Confirmation:**
- Simple toast: "Invitation resent to [email]"
- No modal needed

**Revoke Confirmation:**
- Title: "Revoke invitation?"
- Message: "This will cancel the invitation to [email]"
- "Cancel" button
- "Revoke" button (warning)

---

#### 5.6.4 BillingPage

**Route:** `/settings/billing`  
**Auth Required:** Yes (admin only)  
**File:** `client/src/pages/organization/BillingPage.tsx`

**Purpose:**  
View subscription status and billing information.

**Note:** MVP excludes actual billing integration. This page shows placeholder/coming soon state.

**Layout:**

**Header:**
- Page title: "Settings"
- SettingsNav tabs component

**Content:**

**Current Plan Card:**
- Plan name: "Free Tier"
- Features included:
  - Unlimited projects
  - 1,000 records per month
  - 5 team members
  - Standard support
- "Upgrade Plan" button (disabled, with tooltip: "Coming soon")

**Usage Summary:**
- Records processed this month: X / 1,000 (progress bar)
- Projects created: X
- Team members: X / 5

**Coming Soon Notice:**
- Icon: CreditCard
- Message: "Subscription plans and billing features coming soon"
- Description: "Currently, all organizations have access to the free tier with full feature access during beta."

**API Calls:**
- `GET /api/organizations/current/usage` - Usage statistics

**Future Enhancement Areas** (not implemented in MVP):
- Payment method management
- Invoices history
- Usage-based billing
- Plan upgrade/downgrade

---

## 6. COMPONENT LIBRARY

### 6.1 Layout Components

#### 6.1.1 MainLayout

**File:** `client/src/components/layout/MainLayout.tsx`

**Purpose:** Wrapper for all authenticated pages with sidebar and header.

**Structure:**
```
┌─────────────────────────────────────┐
│  Header (logo, user menu)           │
├──────────┬──────────────────────────┤
│          │                          │
│ Sidebar  │  Page Content            │
│          │  (children)              │
│          │                          │
└──────────┴──────────────────────────┘
```

**Props:**
```typescript
interface MainLayoutProps {
  children: React.ReactNode;
}
```

**Components:**
- Sidebar navigation
- Header with user menu
- Main content area

---

#### 6.1.2 Sidebar

**File:** `client/src/components/layout/Sidebar.tsx`

**Navigation Items:**

```typescript
const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/projects', icon: FolderOpen, label: 'Projects' },
  { path: '/sources', icon: Server, label: 'Sources' },
  {
    label: 'Settings',
    icon: Settings,
    children: [
      { path: '/settings/organization', label: 'Organization' },
      { path: '/settings/team', label: 'Team' },
      { path: '/settings/invitations', label: 'Invitations' },
      { path: '/settings/billing', label: 'Billing' },
    ],
  },
];
```

**Active State:**
- Highlight current route
- Bold text
- Primary color background

---

#### 6.1.3 Header

**File:** `client/src/components/layout/Header.tsx`

**Elements:**
- Logo (left)
- Organization name (if available)
- User menu dropdown (right):
  - User name + email
  - "Profile" link
  - "Logout" button

**User Menu Implementation:**

```typescript
<DropdownMenu>
  <DropdownMenuTrigger>
    <Avatar>
      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
    </Avatar>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>
      {user.name}
      <p className="text-sm text-gray-500">{user.email}</p>
    </DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={handleLogout}>
      Logout
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

### 6.2 Shared Components

#### 6.2.1 DataTable

**File:** `client/src/components/shared/DataTable.tsx`

**Purpose:** Reusable table with sorting, filtering, pagination.

**Props:**
```typescript
interface Column<T> {
  key: string;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  emptyState?: React.ReactNode;
}
```

**Features:**
- Column sorting
- Custom cell rendering
- Empty state handling
- Responsive (cards on mobile)

---

#### 6.2.2 StatusBadge

**File:** `client/src/components/shared/StatusBadge.tsx`

**Purpose:** Consistent status indicators across the app.

**Props:**
```typescript
interface StatusBadgeProps {
  status: 'active' | 'processing' | 'ready' | 'error' | 'pending' | 'expired';
  label?: string;
}
```

**Color Scheme:**
- active: Green
- processing: Yellow/amber
- ready: Green
- error: Red
- pending: Yellow
- expired: Red

---

#### 6.2.3 EmptyState

**File:** `client/src/components/shared/EmptyState.tsx`

**Purpose:** Consistent empty state messaging.

**Props:**
```typescript
interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

**Usage Example:**
```typescript
<EmptyState
  icon={FolderOpen}
  title="No projects yet"
  description="Create your first project to start preparing data"
  action={{
    label: "Create Project",
    onClick: () => navigate('/projects/new')
  }}
/>
```

---

#### 6.2.4 FileUpload

**File:** `client/src/components/shared/FileUpload.tsx`

**Purpose:** Drag-and-drop file upload with progress.

**Props:**
```typescript
interface FileUploadProps {
  accept: string[];
  maxSize: number; // in bytes
  onUpload: (file: File) => Promise<void>;
  onError?: (error: string) => void;
}
```

**States:**
- Empty (drag & drop area)
- Uploading (progress bar)
- Complete (file info + change button)
- Error (error message + retry)

**Accepted Formats:**
- CSV: `.csv`
- Excel: `.xlsx`, `.xls`
- JSON: `.json`

**File Upload Flow:**

```typescript
const handleFileUpload = async (file: File) => {
  // 1. Validate file type
  if (!acceptedFormats.includes(file.type)) {
    onError('Invalid file type');
    return;
  }
  
  // 2. Validate file size
  if (file.size > maxSize) {
    onError(`File too large. Max size: ${maxSize / 1024 / 1024}MB`);
    return;
  }
  
  // 3. Upload file
  const formData = new FormData();
  formData.append('file', file);
  
  try {
    await onUpload(file);
  } catch (error) {
    onError('Upload failed. Please try again.');
  }
};
```

---

#### 6.2.5 LoadingSpinner

**File:** `client/src/components/shared/LoadingSpinner.tsx`

**Purpose:** Consistent loading indicator.

**Variants:**
- Small (16px) - inline loading
- Medium (32px) - default
- Large (64px) - full page loading

**Props:**
```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}
```

---

### 6.3 Form Components

All form components use React Hook Form for validation and state management.

#### 6.3.1 FormField

**File:** `client/src/components/forms/FormField.tsx`

**Purpose:** Wrapper for form inputs with label, error display.

**Props:**
```typescript
interface FormFieldProps {
  label: string;
  name: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}
```

---

#### 6.3.2 SearchInput

**File:** `client/src/components/forms/SearchInput.tsx`

**Purpose:** Debounced search input with clear button.

**Props:**
```typescript
interface SearchInputProps {
  placeholder: string;
  onSearch: (query: string) => void;
  debounceMs?: number; // default: 300
}
```

**Features:**
- Debounced search
- Clear button (X icon)
- Search icon

---

### 6.4 Authentication Components

#### 6.4.1 AuthContext

**File:** `client/src/contexts/AuthContext.tsx`

**Purpose:** Global authentication state and user data.

**Context Value:**
```typescript
interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  register: (data: RegisterData) => Promise<void>;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member';
  organization: {
    id: string;
    name: string;
  };
}
```

**Auth Response Parsing:**

CRITICAL: The User type MUST match API response structure. Based on Constitution and API Contract:

```typescript
// API Response Structure (from /api/auth/login and /api/auth/register)
{
  success: true,
  data: {
    accessToken: string,
    refreshToken: string,
    user: {
      id: string,
      email: string,
      name: string,
      // These are TOP-LEVEL fields in user object, NOT nested
      role: 'admin' | 'member',
      organization: {
        id: string,
        name: string
      }
    }
  }
}

// AuthContext User type MUST match this structure
interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member';  // TOP-LEVEL, not user.user.role
  organization: {             // TOP-LEVEL, not user.user.organization
    id: string;
    name: string;
  };
}

// CORRECT parsing in login/register:
const handleLogin = async (credentials) => {
  const response = await apiClient.post('/auth/login', credentials);
  const { accessToken, refreshToken, user } = response.data.data;
  
  // Store tokens
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
  
  // Set user - use response user object directly
  setUser(user);
};

// WRONG (DO NOT DO THIS):
setUser({
  ...response.data.data.user,
  role: response.data.data.role,  // Wrong: role already in user object
  organization: response.data.data.organization  // Wrong: organization already in user object
});
```

**Token Storage:**

Per Constitution Section C:
- accessToken stored in localStorage
- refreshToken stored in localStorage
- Tokens cleared on logout

---

#### 6.4.2 ProtectedRoute

**File:** `client/src/components/auth/ProtectedRoute.tsx`

**Purpose:** Wrapper for authenticated routes with redirect.

**Props:**
```typescript
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'member';
}
```

**Logic:**
```typescript
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole 
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};
```

---

### 6.5 API Client Configuration

#### 6.5.1 API Client Enforcement Rule

**CRITICAL: No Direct fetch() Calls**

**Rule:** ALL API requests MUST use the centralized API client (`client/src/lib/api.ts`). Direct `fetch()` calls are prohibited.

**Rationale:**
- Consistent error handling
- Centralized authentication token injection
- Response envelope standardization
- Request/response interceptors
- Retry logic for transient failures

**Verification:**

```bash
# Verify no direct fetch calls in components/pages
grep -r "fetch(" client/src --include="*.tsx" --include="*.ts" --exclude-dir=lib
# Expected: No matches (only lib/api.ts should use fetch)
```

#### 6.5.2 API Client Implementation

**File:** `client/src/lib/api.ts`

**Purpose:** Centralized HTTP client with authentication and error handling.

**Configuration:**

```typescript
import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: Add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: Handle errors and token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle 401: Token expired
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post('/api/auth/refresh', { refreshToken });
        const { accessToken } = response.data.data;
        
        localStorage.setItem('accessToken', accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed: Logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;
```

**Usage in Components:**

```typescript
import apiClient from '@/lib/api';

// GET request
const fetchProjects = async () => {
  const response = await apiClient.get('/projects');
  return response.data.data;
};

// POST request
const createProject = async (data) => {
  const response = await apiClient.post('/projects', data);
  return response.data.data;
};

// PATCH request
const updateProject = async (id, data) => {
  const response = await apiClient.patch(`/projects/${id}`, data);
  return response.data.data;
};

// DELETE request
const deleteProject = async (id) => {
  await apiClient.delete(`/projects/${id}`);
};
```

**File Uploads:**

```typescript
const uploadFile = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await apiClient.post('/sources', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data.data;
};
```

---

## 7. MANDATORY UI COMPONENTS

This section implements Constitution v4.6 Tier 1 pre-flight gates. These components are MANDATORY and verified by Agent 6 Phase 0.5 blocking gates before any page implementation begins.

### 7.1 ErrorBoundary (MANDATORY)

**Status:** MANDATORY - Already specified in Section 2.5

**Verification:** See Section 2.5.5 for verification commands

**Cross-Reference:** Section 2.5 (Mandatory Infrastructure Components)

**Implementation:** ErrorBoundary component MUST be created FIRST before any page components per Section 2.5.4 Implementation Checklist.

---

### 7.2 AcceptInvitePage (CONDITIONAL MANDATORY)

**Status:** CONDITIONAL - MANDATORY if invitation endpoints exist in API Contract

**Condition:** If API Contract includes `POST /api/invitations/accept/:token` endpoint, then AcceptInvitePage is MANDATORY.

**Verification Condition:**

```bash
# Check if API Contract defines invitation acceptance endpoint
grep -q "POST /api/invitations/accept" 04-API-CONTRACT.md
if [ $? -eq 0 ]; then
  echo "CONDITION MET: AcceptInvitePage is MANDATORY"
else
  echo "CONDITION NOT MET: AcceptInvitePage optional"
fi
```

**Page Requirements:**

Per Section 5.1.3, AcceptInvitePage MUST implement:

1. **Token Verification:**
   - API call: `GET /api/invitations/verify/:token`
   - Loading state while verifying
   - Error state for invalid/expired tokens

2. **Registration Form** (for new users):
   - Full name input (required)
   - Email input (pre-filled from invitation, read-only)
   - Password input (required, min 8 chars)
   - Confirm password input (must match)
   - "Accept Invitation" button

3. **Existing User Flow:**
   - Detect existing user from verification response
   - Show "Login to accept" message
   - Redirect to login with returnUrl

4. **Error Handling:**
   - Invalid token: Display error message
   - Expired token: Display error with support link
   - Registration validation errors

**Verification Script:**

```bash
#!/bin/bash
# verify-accept-invite-page.sh

echo "=== Verifying AcceptInvitePage Component ==="

# Check if invitation endpoints exist in API Contract
if ! grep -q "POST /api/invitations/accept" 04-API-CONTRACT.md; then
  echo "SKIP: No invitation endpoints in API Contract"
  exit 0
fi

echo "CONDITION MET: Invitation endpoints exist - AcceptInvitePage is MANDATORY"

# Check page file exists
if [ ! -f "client/src/pages/auth/AcceptInvitePage.tsx" ]; then
  echo "FAIL: AcceptInvitePage.tsx does not exist"
  exit 1
fi

echo "PASS: AcceptInvitePage.tsx exists"

# Check route defined
if ! grep -q "/accept-invitation/:token" client/src/App.tsx; then
  echo "FAIL: AcceptInvitePage route not defined in App.tsx"
  exit 1
fi

echo "PASS: AcceptInvitePage route defined"

# Check API calls implemented
if ! grep -q "GET /api/invitations/verify" client/src/pages/auth/AcceptInvitePage.tsx; then
  echo "FAIL: Token verification API call missing"
  exit 1
fi

echo "PASS: Token verification implemented"

if ! grep -q "POST /api/invitations/accept" client/src/pages/auth/AcceptInvitePage.tsx; then
  echo "FAIL: Accept invitation API call missing"
  exit 1
fi

echo "PASS: Accept invitation implemented"

echo "✓ AcceptInvitePage verification complete"
```

**Agent 6 Integration:**

Agent 6 Phase 0.5 MUST run this verification script. If script exits with code 1, build STOPS.

---

### 7.3 API Client 401 Handling (MANDATORY)

**Status:** MANDATORY - ALL applications with authentication

**Requirement:** API client MUST handle 401 responses by redirecting to login page.

**Implementation Location:** `client/src/lib/api.ts` (already specified in Section 6.5.2)

**Required Behavior:**

1. **401 Response Detection:**
   - Intercept all 401 responses
   - Attempt token refresh using refresh token

2. **Token Refresh Logic:**
   - Call `POST /api/auth/refresh` with refresh token
   - If successful: Retry original request with new access token
   - If failed: Proceed to logout

3. **Logout on Session Expiry:**
   - Clear tokens from localStorage
   - Redirect to login page using `window.location.href = '/login'`
   - MUST use full page reload (window.location.href), NOT React Router navigate()

**Rationale for window.location.href:**
- Ensures complete application state reset
- Clears all React context and memory
- Prevents stale authenticated state
- Forces fresh app initialization

**Verification Script:**

```bash
#!/bin/bash
# verify-api-client-401-handling.sh

echo "=== Verifying API Client 401 Handling ==="

# Check API client file exists
if [ ! -f "client/src/lib/api.ts" ]; then
  echo "FAIL: api.ts does not exist"
  exit 1
fi

echo "PASS: api.ts exists"

# Check 401 interceptor exists
if ! grep -q "error.response?.status === 401" client/src/lib/api.ts; then
  echo "FAIL: 401 status check missing in interceptor"
  exit 1
fi

echo "PASS: 401 interceptor exists"

# Check token refresh attempt
if ! grep -q "POST.*auth/refresh" client/src/lib/api.ts || \
   ! grep -q "/api/auth/refresh" client/src/lib/api.ts; then
  echo "FAIL: Token refresh logic missing"
  exit 1
fi

echo "PASS: Token refresh implemented"

# Check redirect to login
if ! grep -q "window.location.href.*=.*'/login'" client/src/lib/api.ts; then
  echo "FAIL: Redirect to login missing or using wrong method (must use window.location.href)"
  exit 1
fi

echo "PASS: Redirect to login with window.location.href"

# Check token clearing
if ! grep -q "localStorage.removeItem.*accessToken" client/src/lib/api.ts || \
   ! grep -q "localStorage.removeItem.*refreshToken" client/src/lib/api.ts; then
  echo "FAIL: Token clearing logic missing"
  exit 1
fi

echo "PASS: Token clearing implemented"

echo "✓ API Client 401 handling verification complete"
```

**Common Mistakes:**

**❌ WRONG: Using React Router for logout redirect**
```typescript
import { useNavigate } from 'react-router-dom';

// This is WRONG - navigate() won't reset app state
navigate('/login');
```

**✓ CORRECT: Using window.location.href**
```typescript
// This is CORRECT - forces full page reload
window.location.href = '/login';
```

**Agent 6 Integration:**

Agent 6 Phase 0.5 MUST run this verification script. If script exits with code 1, build STOPS.

---

### 7.4 Mandatory Components Summary

**Total Mandatory Components: 3**

| Component | Status | Condition | Verification Script | Phase |
|-----------|--------|-----------|---------------------|-------|
| ErrorBoundary | MANDATORY | Always | verify-error-boundary.sh (Build Prompt v24) | Phase 0.7d |
| AcceptInvitePage | CONDITIONAL | If invitation endpoints exist | verify-accept-invite-page.sh | Phase 0.5 |
| API Client 401 | MANDATORY | Always (if auth exists) | verify-api-client-401-handling.sh | Phase 0.5 |

**Agent 6 Phase 0.5 Blocking Gate:**

Before implementing any pages, Agent 6 MUST:

1. Run `verify-error-boundary.sh` → If fails, STOP
2. Run `verify-accept-invite-page.sh` → If fails, STOP
3. Run `verify-api-client-401-handling.sh` → If fails, STOP

**Only if all 3 scripts PASS** can Agent 6 proceed to Phase 1 (page implementation).

**Expected Outcome:**
- Zero missing component issues at Tier 1
- All mandatory infrastructure in place before page creation
- Hygiene Gate: PASS

---

## 8. MACHINE-READABLE ROUTES-PAGES MANIFEST

**Status:** MANDATORY per Constitution Section U (single-file output)

**Format:** JSON embedded as code block in this document (NOT separate file)

**Purpose:**
- Agent 6 validates pages before creation
- Prevents route-page mapping errors
- Ensures API endpoints exist before page implementation
- Eliminates placeholder components

**Folder Structure Policy:** FLEXIBLE (pages can be reorganized)

**Verification:**
- Agent 6 parses this JSON
- Validates API endpoints exist in API Contract
- Checks routes match exactly
- Ensures component dependencies available

**Machine-Readable Routes-Pages Manifest:**

```json
{
  "version": "1.0",
  "totalPages": 17,
  "folderStructurePolicy": "FLEXIBLE",
  "pages": [
    {
      "id": "page-01",
      "name": "LoginPage",
      "filePath": "client/src/pages/auth/LoginPage.tsx",
      "routePath": "/login",
      "authenticated": false,
      "purpose": "User authentication with email/password",
      "apiDependencies": [
        "POST /api/auth/login"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "FormField",
        "Button",
        "Input"
      ]
    },
    {
      "id": "page-02",
      "name": "RegisterPage",
      "filePath": "client/src/pages/auth/RegisterPage.tsx",
      "routePath": "/register",
      "authenticated": false,
      "purpose": "New user registration with organization creation",
      "apiDependencies": [
        "POST /api/auth/register"
      ],
      "dataDependencies": [],
      "componentDependencies": [
        "FormField",
        "Button",
        "Input"
      ]
    },
    {
      "id": "page-03",
      "name": "AcceptInvitePage",
      "filePath": "client/src/pages/auth/AcceptInvitePage.tsx",
      "routePath": "/accept-invitation/:token",
      "authenticated": false,
      "purpose": "Team member invitation acceptance with account creation",
      "apiDependencies": [
        "GET /api/invitations/verify/:token",
        "POST /api/invitations/accept/:token"
      ],
      "dataDependencies": [
        "token (URL parameter)"
      ],
      "componentDependencies": [
        "FormField",
        "Button",
        "Input",
        "LoadingSpinner"
      ]
    },
    {
      "id": "page-04",
      "name": "DashboardPage",
      "filePath": "client/src/pages/dashboard/DashboardPage.tsx",
      "routePath": "/",
      "authenticated": true,
      "purpose": "Organization overview showing key metrics and recent activity",
      "apiDependencies": [
        "GET /api/projects",
        "GET /api/datasets",
        "GET /api/sources",
        "GET /api/organizations/current/stats"
      ],
      "dataDependencies": [
        "AuthContext.user",
        "AuthContext.organization"
      ],
      "componentDependencies": [
        "MainLayout",
        "DataTable",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-05",
      "name": "ProjectsListPage",
      "filePath": "client/src/pages/projects/ProjectsListPage.tsx",
      "routePath": "/projects",
      "authenticated": true,
      "purpose": "Display all projects in organization with filtering",
      "apiDependencies": [
        "GET /api/projects"
      ],
      "dataDependencies": [
        "AuthContext.organization"
      ],
      "componentDependencies": [
        "MainLayout",
        "SearchInput",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-06",
      "name": "CreateProjectPage",
      "filePath": "client/src/pages/projects/CreateProjectPage.tsx",
      "routePath": "/projects/new",
      "authenticated": true,
      "purpose": "Create new data preparation project",
      "apiDependencies": [
        "POST /api/projects",
        "POST /api/sources"
      ],
      "dataDependencies": [
        "AuthContext.organization"
      ],
      "componentDependencies": [
        "MainLayout",
        "FormField",
        "FileUpload",
        "Button"
      ]
    },
    {
      "id": "page-07",
      "name": "ProjectDetailPage",
      "filePath": "client/src/pages/projects/ProjectDetailPage.tsx",
      "routePath": "/projects/:id",
      "authenticated": true,
      "purpose": "Project overview with recent activity",
      "apiDependencies": [
        "GET /api/projects/:id",
        "GET /api/projects/:id/sources",
        "GET /api/projects/:id/datasets",
        "GET /api/projects/:id/stats"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "ProjectNav",
        "DataTable",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-08",
      "name": "ProjectSettingsPage",
      "filePath": "client/src/pages/projects/ProjectSettingsPage.tsx",
      "routePath": "/projects/:id/settings",
      "authenticated": true,
      "purpose": "Project configuration and metadata",
      "apiDependencies": [
        "GET /api/projects/:id",
        "PATCH /api/projects/:id",
        "DELETE /api/projects/:id"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "ProjectNav",
        "FormField",
        "Button"
      ]
    },
    {
      "id": "page-09",
      "name": "ProjectDatasetsPage",
      "filePath": "client/src/pages/projects/ProjectDatasetsPage.tsx",
      "routePath": "/projects/:id/datasets",
      "authenticated": true,
      "purpose": "Datasets within specific project",
      "apiDependencies": [
        "GET /api/projects/:id",
        "GET /api/projects/:id/datasets",
        "POST /api/datasets",
        "DELETE /api/datasets/:id"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "ProjectNav",
        "DataTable",
        "SearchInput",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-10",
      "name": "DatasetDetailPage",
      "filePath": "client/src/pages/datasets/DatasetDetailPage.tsx",
      "routePath": "/datasets/:id",
      "authenticated": true,
      "purpose": "Dataset details and statistics",
      "apiDependencies": [
        "GET /api/datasets/:id",
        "GET /api/datasets/:id/schema",
        "GET /api/datasets/:id/stats"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "DatasetNav",
        "DataTable",
        "StatusBadge"
      ]
    },
    {
      "id": "page-11",
      "name": "DatasetPreviewPage",
      "filePath": "client/src/pages/datasets/DatasetPreviewPage.tsx",
      "routePath": "/datasets/:id/preview",
      "authenticated": true,
      "purpose": "Preview dataset records before export",
      "apiDependencies": [
        "GET /api/datasets/:id",
        "GET /api/datasets/:id/records",
        "GET /api/datasets/:id/sample"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "DatasetNav",
        "DataTable",
        "SearchInput",
        "EmptyState"
      ]
    },
    {
      "id": "page-12",
      "name": "DatasetExportPage",
      "filePath": "client/src/pages/datasets/DatasetExportPage.tsx",
      "routePath": "/datasets/:id/export",
      "authenticated": true,
      "purpose": "Export configuration and download",
      "apiDependencies": [
        "GET /api/datasets/:id",
        "POST /api/datasets/:id/export",
        "GET /api/datasets/:id/export/:exportId/status",
        "GET /api/datasets/:id/export/:exportId/download"
      ],
      "dataDependencies": [
        "id (URL parameter)"
      ],
      "componentDependencies": [
        "MainLayout",
        "DatasetNav",
        "FormField",
        "Button",
        "LoadingSpinner"
      ]
    },
    {
      "id": "page-13",
      "name": "SourcesListPage",
      "filePath": "client/src/pages/sources/SourcesListPage.tsx",
      "routePath": "/sources",
      "authenticated": true,
      "purpose": "All data sources in organization",
      "apiDependencies": [
        "GET /api/sources",
        "POST /api/sources/:id/sync",
        "DELETE /api/sources/:id"
      ],
      "dataDependencies": [
        "AuthContext.organization"
      ],
      "componentDependencies": [
        "MainLayout",
        "SearchInput",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-14",
      "name": "CreateSourcePage",
      "filePath": "client/src/pages/sources/CreateSourcePage.tsx",
      "routePath": "/sources/new",
      "authenticated": true,
      "purpose": "Connect new data source",
      "apiDependencies": [
        "POST /api/sources",
        "POST /api/sources/:id/test"
      ],
      "dataDependencies": [
        "AuthContext.organization",
        "projectId (optional query param)"
      ],
      "componentDependencies": [
        "MainLayout",
        "FormField",
        "FileUpload",
        "Button"
      ]
    },
    {
      "id": "page-15",
      "name": "OrganizationSettingsPage",
      "filePath": "client/src/pages/organization/OrganizationSettingsPage.tsx",
      "routePath": "/settings/organization",
      "authenticated": true,
      "purpose": "Organization profile settings",
      "apiDependencies": [
        "GET /api/organizations/current",
        "PATCH /api/organizations/current"
      ],
      "dataDependencies": [
        "AuthContext.user (admin role required)"
      ],
      "componentDependencies": [
        "MainLayout",
        "SettingsNav",
        "FormField",
        "Button"
      ]
    },
    {
      "id": "page-16",
      "name": "TeamMembersPage",
      "filePath": "client/src/pages/organization/TeamMembersPage.tsx",
      "routePath": "/settings/team",
      "authenticated": true,
      "purpose": "Team member management",
      "apiDependencies": [
        "GET /api/organizations/current/members",
        "POST /api/invitations",
        "PATCH /api/organizations/members/:userId",
        "DELETE /api/organizations/members/:userId"
      ],
      "dataDependencies": [
        "AuthContext.user (admin or member role)"
      ],
      "componentDependencies": [
        "MainLayout",
        "SettingsNav",
        "DataTable",
        "StatusBadge",
        "Button"
      ]
    },
    {
      "id": "page-17",
      "name": "InvitationsPage",
      "filePath": "client/src/pages/organization/InvitationsPage.tsx",
      "routePath": "/settings/invitations",
      "authenticated": true,
      "purpose": "Pending invitation management",
      "apiDependencies": [
        "GET /api/invitations",
        "POST /api/invitations/:id/resend",
        "DELETE /api/invitations/:id"
      ],
      "dataDependencies": [
        "AuthContext.user (admin role required)"
      ],
      "componentDependencies": [
        "MainLayout",
        "SettingsNav",
        "DataTable",
        "StatusBadge",
        "EmptyState"
      ]
    },
    {
      "id": "page-18",
      "name": "BillingPage",
      "filePath": "client/src/pages/organization/BillingPage.tsx",
      "routePath": "/settings/billing",
      "authenticated": true,
      "purpose": "Subscription and billing (MVP: placeholder)",
      "apiDependencies": [
        "GET /api/organizations/current/usage"
      ],
      "dataDependencies": [
        "AuthContext.user (admin role required)"
      ],
      "componentDependencies": [
        "MainLayout",
        "SettingsNav"
      ]
    }
  ]
}
```

---

## 9. VERIFICATION COMMANDS

### 9.1 Page Count Verification

```bash
# Total page count
find client/src/pages -name "*.tsx" -type f | wc -l
# Expected: 17

# Count by category
echo "Auth pages:"
find client/src/pages/auth -name "*.tsx" -type f | wc -l
# Expected: 3

echo "Dashboard pages:"
find client/src/pages/dashboard -name "*.tsx" -type f | wc -l
# Expected: 1

echo "Project pages:"
find client/src/pages/projects -name "*.tsx" -type f | wc -l
# Expected: 5

echo "Dataset pages:"
find client/src/pages/datasets -name "*.tsx" -type f | wc -l
# Expected: 3

echo "Source pages:"
find client/src/pages/sources -name "*.tsx" -type f | wc -l
# Expected: 2

echo "Organization pages:"
find client/src/pages/organization -name "*.tsx" -type f | wc -l
# Expected: 4
```

### 9.2 Route-Page Parity Verification

```bash
# Verify all routes map to real page components
grep -o 'element={<[^>]*Page' client/src/App.tsx | sed 's/element={<//' | sort -u > /tmp/routes.txt
find client/src/pages -name "*Page.tsx" | xargs -n1 basename | sed 's/.tsx//' | sort -u > /tmp/pages.txt
diff /tmp/routes.txt /tmp/pages.txt
# Expected: No differences
```

### 9.3 API Dependency Verification

```bash
# Verify API endpoints exist before page implementation
# (Agent 6 will use routes-pages-manifest.json for this)

# Example: Check LoginPage API dependency
grep -q "POST /api/auth/login" 04-API-CONTRACT.md && echo "PASS: Login endpoint exists" || echo "FAIL: Login endpoint missing"

# Example: Check ProjectsListPage API dependency
grep -q "GET /api/projects" 04-API-CONTRACT.md && echo "PASS: Projects endpoint exists" || echo "FAIL: Projects endpoint missing"
```

### 9.4 Navigation Component Verification

```bash
# Verify navigation components exist
test -f client/src/components/navigation/SettingsNav.tsx && echo "PASS: SettingsNav" || echo "FAIL: SettingsNav missing"
test -f client/src/components/navigation/ProjectNav.tsx && echo "PASS: ProjectNav" || echo "FAIL: ProjectNav missing"
test -f client/src/components/navigation/DatasetNav.tsx && echo "PASS: DatasetNav" || echo "FAIL: DatasetNav missing"

# Verify navigation imported in pages
grep -l "SettingsNav" client/src/pages/organization/*.tsx | wc -l
# Expected: 4 (all settings pages)

grep -l "ProjectNav" client/src/pages/projects/Project*.tsx | wc -l
# Expected: 3 (ProjectDetailPage, ProjectDatasetsPage, ProjectSettingsPage)

grep -l "DatasetNav" client/src/pages/datasets/Dataset*.tsx | wc -l
# Expected: 3 (DatasetDetailPage, DatasetPreviewPage, DatasetExportPage)
```

### 9.5 Mandatory Components Verification

**See Section 7 for complete mandatory components verification.**

```bash
# ErrorBoundary (see Section 2.5.5)
test -f client/src/components/ErrorBoundary.tsx && echo "PASS: ErrorBoundary exists" || echo "FAIL: ErrorBoundary missing"

# AcceptInvitePage (conditional - see Section 7.2)
if grep -q "POST /api/invitations/accept" 04-API-CONTRACT.md; then
  test -f client/src/pages/auth/AcceptInvitePage.tsx && echo "PASS: AcceptInvitePage exists" || echo "FAIL: AcceptInvitePage missing"
else
  echo "SKIP: AcceptInvitePage not required (no invitation endpoints)"
fi

# API Client 401 handling (see Section 7.3)
grep -q "window.location.href.*'/login'" client/src/lib/api.ts && echo "PASS: 401 redirect" || echo "FAIL: 401 redirect missing"
```

### 9.6 Auth Context Alignment Verification

```bash
# Verify AuthContext User type matches API response structure
grep -A 10 "interface User" client/src/contexts/AuthContext.tsx | grep -q "role:" && echo "PASS: role top-level" || echo "FAIL: role not top-level"
grep -A 10 "interface User" client/src/contexts/AuthContext.tsx | grep -q "organization:" && echo "PASS: organization top-level" || echo "FAIL: organization not top-level"

# Verify login/register parsing uses response user object directly
grep -q "setUser(user)" client/src/contexts/AuthContext.tsx && echo "PASS: Direct user assignment" || echo "WARN: Check user assignment logic"
```

---

## DOCUMENT END

**Agent 5 (UI/UX Specification) v35 Complete**

**Output:** `05-UI-SPECIFICATION.md`

**Next Agent:** Agent 6 (Implementation Orchestrator) will read this UI specification to implement all pages and components based on Constitution v4.6 tiered prevention model.

**What Changed in v35:**
- Added Section 7: Mandatory UI Components (implementing Tier 1 pre-flight gates)
- Three mandatory UI patterns: ErrorBoundary, AcceptInvitePage (conditional), API Client 401 handling
- Complete verification scripts for Agent 6 Phase 0.5 blocking gates
- Expected outcome: Zero missing component issues at Tier 1
- Machine-Readable Manifest embedded as JSON code block (Constitution Section U compliance)
- Agent 5 outputs ONE file: 05-UI-SPECIFICATION.md with embedded JSON
- Framework alignment with Constitution v4.6 tiered prevention model
- Mandatory components prevent issues at specification time, not audit time

**Page Count Summary:**
- **Total Pages:** 17 (EXACT)
- **Authentication:** 3 pages
- **Dashboard:** 1 page
- **Projects:** 5 pages
- **Datasets:** 3 pages
- **Sources:** 2 pages
- **Organization:** 4 pages

**Mandatory Components Status:**
- ✓ ErrorBoundary: MANDATORY (all React apps)
- ✓ AcceptInvitePage: CONDITIONAL (if invitation endpoints exist)
- ✓ API Client 401: MANDATORY (all authenticated apps)

**Verification Status:**
- Page count verification commands provided
- Route-page parity checks defined
- Navigation component requirements specified
- API dependency matrix embedded in JSON manifest
- Folder structure policy: FLEXIBLE
- All verification scripts ready for Agent 6 Phase 0.5
