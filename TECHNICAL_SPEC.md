# Technical Specification Document

## 1. System Architecture & Tech Stack

The application is built using a modern, decoupled architecture capable of running as a standalone Single Page Application (SPA) during local Vite development, or deployed natively inside Google Workspace via Google Apps Script (GAS) and Google Sheets backend.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           FRONTEND LAYER                                │
│  React 19 + TypeScript + Vite + Tailwind CSS v4 + Lucide React Icons    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     ▼                               ▼
       [Standalone / Vite Environment]   [Google Apps Script Production]
                     │                               │
            googleSheetsSimulator.ts              google.script.run RPC
            (LocalStorage Persistence)                       │
                     │                               ▼
                     └─────────────────────► Google Sheets Backend
                                             (Items, RBAC, Budgets, Audit)
```

### Tech Stack Components:
- **Framework**: React 19 (`react`, `react-dom`) with TypeScript.
- **Build Tooling**: Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), `tsx`, `esbuild`.
- **UI Components & Motion**: `lucide-react` for icons, `motion` (Framer Motion v12) for layout transitions and modals.
- **Backend Bridge**: Dual-mode data persistence adapter (`googleSheetsSimulator.ts` for browser sandbox, Google Apps Script `Code.gs` for live Google Sheets integration).
- **Email Service**: Google Apps Script `MailApp.sendEmail()` / Simulated email audit logger.

---

## 2. File & Directory Architecture

```
/
├── FEATURE_REQUIREMENTS.md      # Functional business requirements
├── TECHNICAL_SPEC.md            # Technical design & specs
├── Code.gs                      # Google Apps Script backend controller
├── Index.html                   # Monolithic bundle template for Google Apps Script HTMLService
├── index.html                   # Vite SPA entry point
├── package.json                 # Dependencies & build scripts
├── vite.config.ts               # Vite configuration with Tailwind CSS v4
└── src/
    ├── main.tsx                 # React application bootstrapper
    ├── App.tsx                  # Root layout, navigation, global state coordinator
    ├── types.ts                 # Global TypeScript interfaces, types, & enums
    ├── components/
    │   ├── Header.tsx           # Navigation bar, user profile, active session indicator
    │   ├── FormTab.tsx          # Reimbursement request submission form
    │   ├── DashboardTab.tsx     # Financial summary metrics & paginated expense ledger
    │   └── AdminPanel.tsx       # RBAC management, budget allocator, audit log
    └── utils/
        └── googleSheetsSimulator.ts # Data persistence layer & email dispatch simulator
```

---

## 3. Data Schema & Type Definitions (`src/types.ts`)

```typescript
export type RequestType = 'Actual' | 'Estimate';

export type RequestStatus = 'Submitted' | 'Accepted' | 'Rejected' | 'Paid';

export type RBACRole = 'Chairman' | 'President' | 'Treasurer' | 'Secretary' | 'DBTreasurer' | 'General';

export interface ReimbursementItem {
  id: number;
  date: string;
  requester: string;
  reqEmail: string;
  reqPhone?: string;
  puja: string;
  category: string;
  subCategory?: string;
  description: string;
  amount: number;
  status: RequestStatus;
  reqType: RequestType;
  payTo?: string;
  payMode?: string;
  zelleId?: string;
  tlEmail?: string;
  receiptUrl?: string;
  notes?: string;
  history?: AuditEntry[];
}

export interface UserContext {
  email: string;
  role: RBACRole;
  isObserver: boolean;
  isExecutive: boolean;
}

export interface AuditEntry {
  timestamp: string;
  action: string;
  performedBy: string;
  details?: string;
}

export interface EmailNotification {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  sentAt: string;
  type: 'Requester' | 'TeamLead' | 'Treasurer' | 'President' | 'Chairman' | 'DBTreasurer';
}

export interface BudgetAllocation {
  category: string;
  budget: number;
}

export interface LookupData {
  categories: string[];
  statuses: string[];
  payStatuses: string[];
  purchasers: string[];
  pujas: string[];
  payTos: string[];
  payModes: string[];
  catSubcats?: Record<string, string[]>;
}
```

---

## 4. Google Sheets Backend & Apps Script Bridge (`Code.gs`)

The backend interacts with a Google Spreadsheet containing five sheets: `Items`, `RBAC`, `Lookups`, `Budgets`, and `AuditLog`.

### Key Functions in `Code.gs`:

#### 1. `getInitialData()`
Reads all data tables from Google Sheets and returns an object containing `items`, `rbac`, `lookups`, `budgets`, and `auditLogs`.

#### 2. `submitForm(formData)`
- Formats request date (`YYYY-MM-DD`).
- Appends new row to `Items` sheet (Columns A through T).
- Writes entry to `AuditLog` sheet.
- Dispatches notification emails via `MailApp.sendEmail()`.

#### 3. `updateItemStatus(id, newStatus, userEmail)`
- Locates row by `id` in `Items` sheet.
- Updates status cell (Column K) and appends audit trail entry.
- Dispatches decision emails to Requester and Team Lead.
- **If `newStatus === 'Accepted'` AND `reqType === 'Actual'`**:
  - Queries `RBAC` sheet for rows where `Role === 'DBTreasurer'`.
  - Dispatches action-required payment processing email to DBTreasurer with custom HTML template containing `Zelle ID` or `Payment Instructions`.

---

## 5. State Management & Component Logic

### 5.1 Global Application State (`App.tsx`)
- `items`: Array of `ReimbursementItem` objects.
- `userContext`: Current active `UserContext` resolved from RBAC mapping.
- `rbacList`: Mappings of email addresses to roles (`Chairman`, `Treasurer`, `Secretary`, `DBTreasurer`).
- `lookups`: Categories, Pujas, Payment Modes, and Subcategory hierarchy mappings.
- `budgets`: Array of `BudgetAllocation` items.
- `auditLogs` & `emailLogs`: Lifecycle audit trail and outbound email dispatch history.

### 5.2 Paginated Expense Ledger (`DashboardTab.tsx`)
- **Filtered State Computation**:
  ```typescript
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Filter by search keyword, category, puja, payment mode, request type
    }).sort((a, b) => b.id - a.id);
  }, [items, searchTerm, selectedCategory, selectedPuja, selectedPayStatus, selectedStatusType]);
  ```
- **Pagination Hook & Calculation**:
  ```typescript
  const [pageSize, setPageSize] = useState<number>(25); // Options: 25, 50, 100
  const [currentPage, setCurrentPage] = useState<number>(1);

  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredItems.slice(startIdx, startIdx + pageSize);
  }, [filteredItems, currentPage, pageSize]);
  ```
- **Reset Trigger**: Changing any filter or `pageSize` automatically resets `currentPage` to `1`.

### 5.3 DBTreasurer Payment Email Logic (`googleSheetsSimulator.ts` & `Code.gs`)
```typescript
if (isAccepted && isActual) {
  const execs = this.getRBAC();
  const dbTreasurerEmails = execs.filter((e: any) => e.role === 'DBTreasurer').map((e: any) => e.email);
  const dbTreasurerList = dbTreasurerEmails.length > 0 ? dbTreasurerEmails : ['dbtreasurer@durgabari.org'];
  const selectedPayMode = item.payMode || 'Selected Payment Mode';
  const zelleInfo = (item.zelleId || '').trim();
  const payModeLower = selectedPayMode.toLowerCase();

  let payDetailLine = '';
  if (payModeLower === 'zelle' && zelleInfo) {
    payDetailLine = `<strong>Zelle ID:</strong> ${zelleInfo}<br/>`;
  } else if (payModeLower === 'other' && zelleInfo) {
    payDetailLine = `<strong>Payment Instructions:</strong> ${zelleInfo}<br/>`;
  } else if (zelleInfo) {
    payDetailLine = `<strong>Payment Details:</strong> ${zelleInfo}<br/>`;
  }

  const dbTreasBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #d97706; margin-top: 0;">Houston Durgabari Puja Committee</h2>
      <h3 style="color: #10b981; border-bottom: 2px solid #a7f3d0; padding-bottom: 8px;">[ACTION REQUIRED] Payment Request Approved for Payment</h3>
      <p>Dear Durgabari Treasurer,<br/>The subject Payment Request is approved for payment by the Puja Committee and to make payment as per details below.</p>
      <div style="background: #f8fafc; border-left: 4px solid #10b981; padding: 12px; margin: 15px 0;">
        <strong>Item ID:</strong> #${item.id}<br/>
        <strong>Requester:</strong> ${item.requester} (${item.reqEmail}${item.reqPhone ? `, Phone: ${item.reqPhone}` : ''})<br/>
        <strong>Category:</strong> ${item.category}${item.subCategory ? ` (${item.subCategory})` : ''}<br/>
        <strong>Amount:</strong> <span style="font-size: 16px; color: #10b981; font-weight: bold;">$${item.amount.toFixed(2)} USD</span><br/>
        <strong>Description:</strong> ${item.description}<br/>
        ${item.payTo ? `<strong>Pay To:</strong> ${item.payTo}<br/>` : ''}
        <strong>Payment Mode:</strong> ${selectedPayMode}<br/>
        ${payDetailLine}
        <strong>Status:</strong> Approved / Actual Payment
      </div>
      <p style="color: #64748b; font-size: 12px; margin-top: 20px;">
        Please proceed with processing the payment as requested.
      </p>
    </div>
  `;

  dbTreasurerList.forEach((dbEmail: string) => {
    this.logEmail(dbEmail, `[ACTION REQUIRED] Payment Request Approved for Payment #${item.id}`, dbTreasBody, 'DBTreasurer');
  });
}
```

---

## 6. Build, Lint & Deployment Scripts

```json
{
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  }
}
```
- **Deployment Target 1 (Cloud Run / Web App)**: Vite builds bundle to `/dist`.
- **Deployment Target 2 (Google Apps Script)**: Code inside `Index.html` embeds standalone bundle for execution inside Google Sheets extension applet.
