# Feature Requirement Document

## 1. Project Overview & Business Purpose
The **Houston Durgabari Puja Committee Reimbursement & Payment Request Management System** is a dedicated web application designed to digitize, streamline, and audit financial reimbursement and pre-approval payment requests for religious and community events (Pujas). 

The system replaces manual paper forms and unorganized emails with a structured digital workflow that connects Requesters, Team Leads, Executive Committee Members (Chairman, Treasurer, Secretary), and the Durgabari Organization Treasurer (DBTreasurer).

---

## 2. User Roles & Access Control (RBAC)

The application enforces role-based authorization to ensure appropriate segregation of duties:

| Role | Description & Permissions |
| :--- | :--- |
| **General / Requester** | Standard user permission. Can create and submit reimbursement or pre-approval payment requests, attach receipts, and view status of their requests. |
| **Team Lead / Approver** | Department or team leader. Receives notification copies of team requests and can review submitted requests for preliminary verification. |
| **Chairman / President** | Executive administrator. Holds primary approval authority to accept or reject reimbursement/payment requests across all categories. |
| **Treasurer** | Financial executive administrator. Reviews budget compliance, approves/rejects requests, and marks approved requests as `Paid` once disbursed. |
| **Secretary** | Executive observer. Granted full view-only access across all requests, financial metrics, and executive sessions without edit/approval buttons. |
| **DBTreasurer (Durgabari Treasurer)** | Organization disbursement treasurer. Observer role for the portal, receiving automated email notifications containing full payment details (including Zelle ID or Payment Instructions) whenever an **Actual** payment request is approved by the committee. |

---

## 3. Core Functional Modules

### 3.1 Request Submission Module (`FormTab`)
- **Dual Request Types**:
  - `Actual`: Requesting reimbursement for funds already spent (requires receipt/invoice upload).
  - `Estimate`: Requesting pre-approval for upcoming vendor or event expenses.
- **Line Item Management**:
  - Ability to add single or multiple item rows in a single submission session.
  - Dynamically calculates line totals and grand request total.
- **Flexible Vendor & Payment Details**:
  - Selection of vendor/payee from pre-configured `Pay To` list or custom input.
  - Payment Mode selection: `Zelle`, `Check`, `Cash`, `Bank Transfer`, or `Other`.
  - Conditional Payment Details fields:
    - If `Zelle` is selected: `Zelle ID (Email / Phone / Name)` field is required.
    - If `Other` is selected: `Payment Instructions` field is required.
- **Categorization & Puja Mapping**:
  - Select applicable Puja event (e.g., Durga Puja, Kali Puja, Saraswati Puja).
  - Main Category selection dynamically populates dependent Sub-Category dropdown options.
- **Receipt & Attachment Upload**:
  - Multi-file drag-and-drop or file selector support for receipts, bills, and quotes.
  - Image preview thumbnail generation with full-screen lightbox image modal viewer.
- **Real-Time Form Validation**:
  - Validates requester name, valid email address, non-zero amount, payment mode details, and required fields before submission.

---

### 3.2 Dashboard & Expense Ledger Module (`DashboardTab`)
- **Financial Key Performance Indicators (KPIs)**:
  - Total Requested Amount.
  - Total Approved Amount (`Accepted` + `Paid`).
  - Total Pending Amount (`Submitted` / under review).
  - Category Budget Progress Bars showing spent vs. allocated budget limits.
  - **Category-Wise Budget vs. Actual Spent & Accepted Estimate Chart**: Side-by-side comparative bar chart visualizing the allocated budget limit (indigo bar), actual finalized spent amount (emerald bar for `Actual` items with `Accepted`/`Paid` status), and cumulative accepted estimates (amber bar for `Estimate` items with `Accepted` status) across all categories.
- **Multi-Criteria Search & Filtering**:
  - Full-text search by Item ID, Requester Name, Description, or Payee.
  - Category filter dropdown.
  - Puja event filter dropdown.
  - Request Type filter (`All Types`, `Actual`, `Estimate`).
  - Status filter (`All Statuses`, `Submitted`, `Accepted`, `Paid`, `Rejected`).
- **Paginated Expense Ledger**:
  - Interactive table displaying all request records with item ID, date, requester, category, description, amount, payment mode, and status badge.
  - **Export to CSV**: Downloadable CSV file export button in the Expense Ledger header enabling committee members to generate offline reports of filtered expense ledger records.
  - **Pagination Controls**:
    - Selectable page size: **25**, **50**, or **100** items per page.
    - Previous / Next navigation buttons with current page and total page indicator (`Page X of Y`).
    - Dynamic record count summary (e.g., `Showing 1 - 25 of 120 records`).
- **Quick Action Triggers**:
  - **View Receipt Modal**: Inspect attached receipt images/documents.
  - **View Audit Trail Modal**: View complete historical lifecycle timestamp log of approvals, rejections, and status transitions for any specific item.
  - **Approval Actions**: Executive roles (Chairman, Treasurer) can click `Approve`, `Reject`, or `Pay Now` directly from the ledger row or modal.

---

### 3.3 Admin & Governance Panel (`AdminPanel`)
- **User Role Simulation Switcher**:
  - Quick-switch user persona between Chairman, Treasurer, Secretary, DBTreasurer, and General User to inspect role-specific UI views.
  - Custom email login simulation for testing RBAC context resolution.
- **Role-Based Access Control (RBAC) Manager**:
  - Add, edit, or remove executive role assignments mapped to specific email addresses.
- **Category & Budget Allocator**:
  - Manage annual/event budget allocations per category and view real-time budget utilization percentages.
- **Master Lookups Configuration**:
  - Add or modify items in core system lists: Pujas, Categories, Subcategory Mappings, Payment Modes, and Pay To entities.
- **Email Notification Audit Log**:
  - Centralized log table recording all outbound email notifications dispatched by the system, detailing recipient, subject, email type, and dispatch timestamp.

---

## 4. Business Workflows & Notification Rules

```
[Requester Submits Request]
       │
       ├──► 1. Outbound Email: Requester Confirmation
       ├──► 2. Outbound Email: Team Lead Notification (if TL specified)
       └──► 3. Outbound Email: Executive Committee Alert (Chairman/Treasurer)
                                   │
                    ┌──────────────┴──────────────┐
                    ▼                             ▼
              [REJECTED]                     [APPROVED]
                    │                             │
          Outbound Email:               Outbound Email:
        Requester & TL Notification   Requester & TL Notification
                                                  │
                                   Is Request Type = "Actual"?
                                       │              │
                                      YES             NO
                                       │              └─► (No DBTreasurer email)
                                       ▼
                         Outbound Email: DBTreasurer
                         - Custom Salutation & Body
                         - Item Summary & Amount
                         - Payment Mode
                         - Zelle ID or Payment Instructions
```

### 4.1 Automated Notification Email Content Specs
1. **Submission Confirmation**: Dispatched to Requester and Team Lead upon new request creation.
2. **Approval / Rejection Decision**: Sent to Requester and Team Lead when an item status changes to `Accepted` or `Rejected`.
3. **DBTreasurer Approved Payment Email**: Triggered **strictly when an `Actual` payment request is approved (`Accepted`)**.
   - **Recipient**: Assigned `DBTreasurer` email addresses (default `dbtreasurer@durgabari.org`).
   - **Subject**: `[ACTION REQUIRED] Payment Request Approved for Payment #<ID>`
   - **Mandatory Salutation & Body Content**:
     > "Dear Durgabari Treasurer,\n\nThe subject Payment Request is approved for payment by the Puja Committee and to make payment as per details below."
   - **Details Card Information**:
     - Item ID, Requester Name, Requester Email, Requester Phone.
     - Category and Subcategory.
     - Total Amount ($ USD).
     - Description & Pay To.
     - Selected Payment Mode (`Zelle`, `Check`, `Cash`, `Bank Transfer`, `Other`).
     - Conditional Detail: `Zelle ID` (if Payment Mode is Zelle) OR `Payment Instructions` (if Payment Mode is Other).
