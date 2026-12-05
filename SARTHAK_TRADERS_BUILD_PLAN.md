# Sarthak Traders --- Billing & Business Management System

## Product Requirements, UI Specification & Phased Development Plan

**Project approach:** Frontend first → client review and approval →
backend implementation → integration → testing → deployment.

**Important delivery rule:** Work on **one phase at a time**. Do not
start the next phase until the current phase is implemented, tested,
reviewed, and explicitly approved by the project owner.

------------------------------------------------------------------------

## 1. Project overview

Sarthak Traders is a retail/trading business selling cement, roofing
materials, and other construction supplies. The shop currently prepares
customer messages manually in WhatsApp, typing product descriptions,
quantities, rates, and calculations.

The application will make this process faster and more reliable by
allowing the shop owner or staff to:

1.  Maintain a reusable product catalogue.
2.  Maintain customer records.
3.  Create quotations and/or sales bills by selecting products.
4.  Calculate line totals, discounts, taxes, charges, and final totals
    automatically.
5.  Record the amount received and the remaining balance.
6.  Generate a professional, printable/downloadable PDF.
7.  Share the PDF with customers through WhatsApp.
8.  Review previous bills, payments, outstanding balances, and sales
    reports.

The first deliverable is a polished, realistic **frontend prototype
using mock data only**. The client must be able to navigate the
application and experience the intended workflow before any backend or
database is built.

### Product principles

-   Make everyday billing quick, clear, and low-friction.
-   Prefer product search and selection over repeatedly typing item
    names.
-   Use simple language suitable for a shop owner or counter staff.
-   Make totals, amount received, and balance due highly visible.
-   Design for desktop use first, while remaining responsive on tablets
    and phones.
-   Avoid implementing accounting, tax, inventory, or payment rules that
    the client has not confirmed.
-   Keep the frontend architecture ready for a later API integration.

------------------------------------------------------------------------

## 2. Confirmed requirements

These are decisions already established and must be respected throughout
development.

### 2.1 Product catalogue

-   **Do not create a separate Brand field.**
-   The brand, where relevant, is already understandable from the
    product name (for example, `UltraTech Cement PPC`).
-   Product names should be the primary way to identify products.
-   Product records should support:
    -   Product name
    -   Category
    -   Unit
    -   Selling rate
    -   Optional purchase rate (only if the client wants it)
    -   Optional stock quantity (only if inventory is approved)
    -   Active/inactive status
-   Example categories: Cement, Roofing, Steel, Sand, Bricks, Other.
-   Example units: Bag, Piece, Kg, Ton, Sheet, Bundle, Box, Meter,
    Truck, and a configurable Other unit.
-   Do not assume all products use the same unit or tax rate.

### 2.2 Billing and payment

Every bill must clearly show:

-   Subtotal
-   Discount, if applicable
-   Tax/GST, if applicable and configured
-   Additional charges (for example transport), if applicable
-   Grand Total
-   Amount Paid
-   Balance Due
-   Payment status

Formula:

`Balance Due = Grand Total - Amount Paid`

Payment status should be derived from the values:

-   **Unpaid:** Amount Paid is zero and balance is greater than zero.
-   **Partially Paid:** Amount Paid is greater than zero and balance is
    greater than zero.
-   **Paid:** Balance is zero.

The UI must prevent the amount paid from exceeding the amount due unless
the client explicitly approves an advance/overpayment workflow. Use
paise-safe or integer currency calculations where practical; do not rely
on floating-point arithmetic for final monetary calculations.

### 2.3 Subsequent payments

A customer may pay part of a bill now and the remainder later.

The intended workflow should support multiple payment entries against
one bill, for example:

-   5 December --- ₹10,000 received
-   8 December --- ₹5,000 received
-   Remaining balance --- recalculated automatically

The original bill items and original bill total must remain unchanged
when a later payment is recorded. Later payments should be represented
as separate payment records/receipts in the eventual backend design.

For the frontend prototype, demonstrate this workflow with mock data and
clearly label it as a prototype interaction.

### 2.4 WhatsApp sharing

The intended workflow is to generate/download a PDF and make it easy to
share with the customer through WhatsApp.

Do not claim that automatic WhatsApp sending is implemented in the
frontend prototype. A normal web application generally needs an
appropriate WhatsApp integration or a user-driven share/download flow.
For the prototype, provide a realistic share action/modal and explain
the intended user flow.

------------------------------------------------------------------------

## 3. Important items that must be confirmed with the client

Do not silently make these business decisions. Use configurable UI
defaults or clearly mark them as pending confirmation.

1.  Is the shop GST-registered?
2.  Should the system generate quotations, final tax invoices, or both?
3.  Which GST rates apply to the products, and are rates inclusive or
    exclusive of GST?
4.  Does the client need HSN/SAC codes, GSTIN, state/place of supply,
    invoice terms, and other tax invoice fields?
5.  Are transport, loading, unloading, or delivery charges used? Are
    they taxable?
6.  Does the client want stock tracking, or only a product/rate
    catalogue?
7.  Does the shop sell on credit and need customer-wise outstanding
    ledgers?
8.  Should payments support cash, UPI, bank transfer, cheque, or other
    methods?
9.  Can one bill contain products with different tax rates?
10. Does the client need quotation-to-invoice conversion?
11. Does the client have a preferred invoice numbering format?
12. What are the shop's exact address, phone, GSTIN (if any), logo, and
    bank/payment details?
13. Does the client want one owner login or multiple staff accounts?
14. Does the shop use Marathi, Hindi, or English on customer bills?

Use sample/demo data for the prototype. Never invent the shop's real
address, GSTIN, logo, or contact information.

------------------------------------------------------------------------

## 4. Recommended technology and project structure

Use the MERN ecosystem, consistent with the existing developer
experience.

### Frontend

-   React
-   Vite
-   JavaScript / JSX (do not introduce TypeScript unless explicitly
    requested)
-   React Router
-   A consistent component library or a carefully implemented reusable
    component system
-   CSS Modules, plain CSS, or the existing styling approach selected at
    project setup
-   Lucide icons or another consistent icon set
-   A chart library only where charts materially improve reports
-   A PDF preview approach suitable for the browser prototype

### Backend --- later, only after client approval

-   Node.js
-   Express
-   MongoDB Atlas
-   Mongoose
-   Zod or equivalent request validation
-   Secure authentication/session strategy
-   PDF generation strategy chosen after invoice requirements are
    confirmed

### Suggested repository layout

``` text
sarthak-traders/
  client/
    public/
    src/
      app/
        routes/
        providers/
      assets/
      components/
        common/
        layout/
        forms/
        tables/
        feedback/
      features/
        dashboard/
        products/
        customers/
        billing/
        payments/
        reports/
        settings/
      data/
        mock/
      hooks/
      lib/
      styles/
      utils/
      App.jsx
      main.jsx
    package.json
  docs/
    SRS.md
    CLIENT_CONFIRMATIONS.md
    API_CONTRACT.md
    DATA_MODEL.md
  README.md
```

This is a suggested structure, not a reason to reorganize an existing
repository unnecessarily. If a repository already exists, inspect it
first and preserve conventions that are working.

### Frontend/backend separation

-   Components must not contain hardcoded business rules scattered
    throughout the UI.
-   Keep mock data in dedicated files.
-   Keep calculations in reusable utility functions.
-   Keep data access behind feature-level service/repository functions
    so mock data can later be replaced with API calls.
-   Do not call a real API in the frontend-only phases.
-   Do not add MongoDB, Express, authentication APIs, or deployment
    configuration during the frontend prototype phases.
-   Do not commit secrets, `.env` files, database credentials, or real
    customer information.

------------------------------------------------------------------------

## 5. Visual design direction

Use the generated Sarthak Traders UI concept image as a visual
reference, not as a pixel-perfect implementation requirement.

### Design language

-   Primary: deep navy blue
-   Accent: warm construction yellow
-   Background: very light cool grey/white
-   Cards: white, subtle borders, restrained shadows
-   Text: dark navy/charcoal with clear contrast
-   Success: green
-   Warning/partial payment: amber
-   Unpaid/overdue: red
-   Use consistent spacing, typography, border radii, icons, and button
    heights.
-   Avoid excessive gradients, decorative animation, and crowded
    screens.

### Layout

Desktop: - Persistent left sidebar with logo/name and navigation. - Main
content area with page title, contextual actions, and page content. -
Consistent top-level spacing and maximum content width. - Tables should
have clear column alignment and row actions.

Mobile/tablet: - Sidebar should become a drawer or compact navigation. -
Tables should become horizontally scrollable or transform into readable
cards. - Billing totals and primary actions must remain accessible. - Do
not simply shrink the desktop layout until it becomes unusable.

### Navigation

Proposed main navigation:

1.  Dashboard
2.  Billing
3.  Products
4.  Customers
5.  Payments / Outstanding
6.  Reports
7.  Settings

Do not add a separate Inventory navigation item unless the client
confirms stock management. If stock tracking is approved, it can be a
Products sub-view or a dedicated module.

------------------------------------------------------------------------

# PART A --- FRONTEND PROTOTYPE (BEFORE CLIENT APPROVAL)

**No backend work in Part A.** All data is mock data, stored locally in
frontend state or browser storage only where useful for demonstrating
flows. Clearly identify demo data where appropriate.

## Phase 0 --- Repository inspection and implementation plan

### Objective

Understand the existing repository and establish a safe, minimal
frontend foundation.

### Tasks

1.  Inspect the repository, package files, current source structure, and
    existing scripts.
2.  Confirm whether this is a new repository or an existing application.
3.  Confirm JavaScript/JSX usage.
4.  Identify existing UI dependencies before adding new ones.
5.  Create or update the project README with setup and run instructions.
6.  Record the proposed routes and reusable component plan.
7.  Do not start building all pages in this phase.

### Deliverables

-   Repository assessment
-   Proposed frontend structure
-   Dependency plan
-   Initial implementation checklist

### Acceptance criteria

-   Existing work is not overwritten.
-   No unnecessary dependency is added.
-   The app can be started using documented commands.
-   No backend or database has been introduced.

### Stop point

Report findings and wait for approval before Phase 1.

------------------------------------------------------------------------

## Phase 1 --- Design system, application shell, and navigation

### Objective

Build the visual foundation that all pages will share.

### Tasks

1.  Set up global typography, colors, spacing, shadows, borders, and
    responsive breakpoints.
2.  Build the application shell:
    -   Sidebar
    -   Sarthak Traders wordmark/text logo placeholder
    -   Navigation items
    -   Active navigation state
    -   Main content container
    -   Page header pattern
    -   Responsive mobile navigation
3.  Create reusable components:
    -   Primary/secondary/tertiary buttons
    -   Icon buttons
    -   Text inputs
    -   Search input
    -   Select/dropdown
    -   Date input
    -   Modal/dialog
    -   Confirmation dialog
    -   Status badge
    -   Summary/stat card
    -   Table
    -   Empty state
    -   Loading skeleton
    -   Toast/notification
    -   Pagination
4.  Add route handling for the planned pages, using placeholder page
    content for now.
5.  Ensure keyboard focus and visible focus states.
6.  Use consistent icons.

### Deliverables

-   Responsive application shell
-   Reusable design system components
-   Working navigation between placeholder routes

### Acceptance criteria

-   Navigation works on desktop and mobile.
-   Active route is visually clear.
-   No horizontal page overflow at common mobile widths.
-   Components have consistent styles and accessible labels.
-   No dead buttons or fake interactions.

### Stop point

Run lint/build/tests, report changed files and screenshots, then wait
for approval.

------------------------------------------------------------------------

## Phase 2 --- Dashboard

### Objective

Create a realistic dashboard that helps the owner understand current
business activity at a glance.

### Suggested dashboard content

Summary cards: - Today's Sales - Bills Generated - Amount Received -
Outstanding Balance

Other sections: - Sales overview chart with date-range selector - Recent
bills table - Recent payments - Outstanding customers preview - Quick
actions: - Create New Bill - Add Product - Add Customer

### Mock data

Use clearly fictional sample records. Keep all totals internally
consistent. Example summary values may be used only as demo values, not
as claims about the real shop.

### Interactions

-   Date range changes the displayed mock chart/data.
-   Recent bill row opens bill details.
-   Quick action navigates to the correct page.
-   View All navigates to the relevant listing.

### Acceptance criteria

-   Dashboard is visually polished and not overcrowded.
-   Every displayed metric has a clear label and sensible formatting.
-   Chart responds to the selected range using mock data.
-   All visible actions work.
-   Empty/loading states are designed.

### Stop point

Run tests/build and show screenshots. Wait for approval.

------------------------------------------------------------------------

## Phase 3 --- Product management

### Objective

Build the product catalogue used by the billing workflow.

### Product list page

Columns: - Product Name - Category - Unit - Selling Rate - Stock (only
if stock tracking is part of the prototype) - Status - Actions

Features: - Search by product name - Filter by category - Sort by
name/rate - Add product - Edit product - Activate/deactivate product -
Pagination or sensible list handling

### Add/edit product form

Fields: - Product Name (required) - Category (required; allow Other) -
Unit (required; allow custom unit if appropriate) - Selling Rate
(required, non-negative) - Purchase Rate (optional, only if approved) -
Opening Stock (optional, only if inventory is approved) - Product
description (optional) - Active status

**Do not add a Brand field.** A product such as UltraTech Cement PPC is
stored by its complete product name.

### Interactions

-   Search and filters work against mock data.
-   Add/edit form validates required fields.
-   Duplicate product warning can be demonstrated.
-   Delete should preferably be replaced by deactivate/archive to
    preserve historical bill references.
-   Product selection in billing should use this same mock catalogue.

### Acceptance criteria

-   Product CRUD interactions work in the prototype.
-   No separate brand field exists anywhere.
-   Unit and category are visible and understandable.
-   Rate formatting is consistent.
-   Product catalogue is usable on smaller screens.

### Stop point

Run tests/build, provide screenshots and changed-file summary, then wait
for approval.

------------------------------------------------------------------------

## Phase 4 --- Customer management

### Objective

Create and maintain customer records.

### Customer list

Suggested columns: - Customer Name - Mobile Number - Total Purchases -
Amount Paid - Outstanding Balance - Last Purchase - Actions

Features: - Search by name/mobile - Add customer - Edit customer - View
customer details - View bill history - View payment history - View
outstanding balance

### Customer form

Potential fields: - Customer name (required) - Mobile number - Billing
address - City - State - PIN code - GSTIN (optional, only if relevant) -
Notes

Do not make optional details mandatory without client confirmation.

### Customer detail page

Sections: - Contact information - Purchase summary - Outstanding
balance - Bills - Payments

### Interactions

-   Search/filter works.
-   Add/edit/view flows work with mock data.
-   Clicking a bill opens its details.
-   Customer totals reconcile with the mock bills/payments.

### Acceptance criteria

-   Customer data is consistent across customer list, bill creation, and
    bill detail.
-   Outstanding amounts match the associated mock bills.
-   Forms show helpful validation messages.

### Stop point

Run tests/build, show screenshots, and wait for approval.

------------------------------------------------------------------------

## Phase 5 --- Billing list and bill detail

### Objective

Build the bill register and a clear view of each bill before
implementing the full create-bill workflow.

### Bill list

Suggested columns: - Bill Number - Date - Customer - Grand Total -
Amount Paid - Balance Due - Status - Actions

Features: - Search by bill number/customer/mobile - Date filter -
Payment status filter - Open bill detail - Download/print action
(prototype) - Create New Bill action

### Bill detail page

Show: - Business header - Bill number/date - Customer details - Item
table - Subtotal - Discount (if applicable) - Tax/GST (if applicable) -
Additional charges (if applicable) - Grand Total - Amount Paid - Balance
Due - Payment status - Payment history - Record Payment action

### Important rules

-   Original bill item details and grand total are immutable after issue
    in the eventual system, except through an explicitly designed
    correction/cancellation workflow.
-   Later payments must not rewrite the original invoice.
-   Do not display contradictory statuses.
-   Use consistent currency formatting.

### Acceptance criteria

-   Bill list filters and search work.
-   Bill details reconcile with mock data.
-   Payment history is visible.
-   Navigation from customer details to bill details works.

### Stop point

Run tests/build, show screenshots, and wait for approval.

------------------------------------------------------------------------

## Phase 6 --- Create bill workflow

### Objective

Implement the main workflow that solves the client's current problem.

### Page structure

A. Customer section - Search existing customer - Select customer -
Quick-add customer if useful and approved - Show relevant customer
details

B. Product section - Search product catalogue - Filter by category if
useful - Add product to bill - Add a manual line item only if the client
approves it - Prevent accidental duplicate rows or make duplicate-row
behavior clear

C. Editable bill item table - Product name - Quantity - Unit - Rate -
Discount (if applicable) - Tax (if applicable) - Line amount - Remove
action

D. Charges and totals - Subtotal - Discount - GST/tax - Transport/other
charges - Grand Total

E. Payment section - Amount Paid now - Balance Due - Payment method (if
approved) - Payment date - Optional payment note/reference

F. Actions - Save Draft - Preview Bill - Generate PDF - Cancel/Discard
with confirmation

### Calculation requirements

Keep calculations in pure utility functions with unit tests.

At minimum:

`Line Amount = Quantity × Rate` (with any approved line-level
discount/tax rules applied explicitly)

`Subtotal = Sum of line amounts`

`Grand Total = Subtotal - Discount + Tax + Additional Charges`

`Balance Due = Grand Total - Amount Paid`

These formulas are illustrative. Final tax-inclusive/exclusive behavior,
rounding, discount order, and charge taxability must be confirmed with
the client before final implementation.

### Validation

-   Customer must be selected or valid customer details entered.
-   At least one valid line item is required.
-   Quantity must be greater than zero.
-   Rate cannot be negative.
-   Amount paid cannot be negative.
-   Amount paid cannot exceed grand total unless advance/overpayment is
    explicitly approved.
-   No NaN, Infinity, or invalid currency values.
-   Recalculate totals immediately when a relevant input changes.
-   Show clear validation near the relevant field.

### UX requirements

-   Product search should be fast and prominent.
-   Keyboard-friendly entry should be considered for counter use.
-   The summary should remain visible on desktop where practical.
-   On mobile, the summary should be easy to reach and not obscure the
    item list.
-   Warn before leaving with unsaved changes.
-   Make the primary action obvious.

### Acceptance criteria

-   User can create a complete mock bill from customer and product
    selection.
-   Totals update correctly for quantity/rate changes.
-   Paid and balance values update correctly.
-   Validation prevents invalid bill data.
-   Save Draft and Preview work with mock state.
-   No real API calls are made.

### Stop point

Run unit tests for all calculation helpers, frontend tests, and
production build. Show a full create-bill workflow
recording/screenshots. Wait for approval.

------------------------------------------------------------------------

## Phase 7 --- PDF invoice preview and sample bill

### Objective

Create the client-facing invoice design. This is one of the most
important review items.

### PDF/invoice layout

Header: - Sarthak Traders - Logo placeholder (do not invent a real
logo) - Business address/contact placeholders - GSTIN placeholder only
if GST registration is confirmed - Invoice title and invoice number

Customer/invoice information: - Customer name - Mobile - Address -
Invoice date - Due date, if the client wants it - Place of supply/GST
details only if required

Item table: - Sr. No. - Product name - Quantity - Unit - Rate - Amount

Totals: - Subtotal - Discount - Tax breakdown, if applicable -
Transport/other charges - Grand Total

Payment summary --- must be prominent: - Amount Paid - Balance Due -
Payment status

Footer: - Terms/notes (client-approved) - Authorized signature area if
required - Thank-you message

### Sample data for the prototype

Use a clearly marked fictional example:

Customer: Rahul Patil

  Product                  Quantity Unit      Rate        Amount
  ---------------------- ---------- ------- ------ -------------
  UltraTech Cement PPC           50 Bag       ₹380       ₹19,000
  Roofing Sheets                 10 Sheet     ₹850        ₹8,500
  **Subtotal**                                       **₹27,500**

For a simple no-tax demonstration only: - Grand Total: ₹27,500 - Amount
Paid: ₹15,000 - Balance Due: ₹12,500 - Status: Partially Paid

**Important:** This is a layout example, not a statement that the actual
business is exempt from GST. The final invoice must follow the client's
confirmed tax requirements.

### PDF behavior

-   Provide a clear invoice preview.
-   Support print and download in the frontend prototype.
-   Ensure the PDF/print layout fits A4 or the paper size agreed with
    the client.
-   Avoid clipping, broken page splits, tiny text, and overlapping
    totals.
-   Use the same bill data as the bill detail page.
-   Clearly distinguish a quotation from a final invoice if both are
    required.
-   Do not claim legal GST invoice compliance until the required
    business and tax details have been confirmed and reviewed.

### Acceptance criteria

-   Sample bill is professional and readable.
-   Amount paid and balance due are clearly visible.
-   Item and total calculations match the bill screen.
-   Print/download works in the supported browser environment.
-   Long product names and multi-page bills are handled gracefully.

### Stop point

Present the sample PDF to the client for review. Wait for approval of
invoice layout and required fields.

------------------------------------------------------------------------

## Phase 8 --- Payments and outstanding balances

### Objective

Demonstrate the full partial-payment and later-payment workflow.

### Payments/Outstanding page

Summary cards: - Total Outstanding - Payments Received Today - Partially
Paid Bills - Unpaid Bills

Outstanding table: - Customer - Bill Number - Bill Date - Grand Total -
Total Paid - Balance Due - Status - Action

Filters: - Customer - Date range - Paid/Partially Paid/Unpaid - Overdue
(only if due dates are used)

### Record payment interaction

When the user records a payment: - Show bill/customer and current
balance. - Enter payment amount. - Select method if enabled. - Enter
payment date. - Enter reference/note if useful. - Show the resulting
balance before confirmation. - Confirm the action. - Add a
payment-history entry. - Update the displayed paid amount and balance.

Example: - Original bill: ₹27,500 - First payment: ₹10,000 - Second
payment: ₹5,000 - Total received: ₹15,000 - Balance due: ₹12,500

The original invoice total and item rows remain unchanged.

### Acceptance criteria

-   Multiple payments can be recorded against one mock bill.
-   Payment history is chronological and understandable.
-   Balance is recalculated correctly.
-   Fully paid bills show Paid status.
-   Invalid/overpayment entries are blocked unless explicitly approved.

### Stop point

Run payment calculation and interaction tests. Show the complete flow
and wait for approval.

------------------------------------------------------------------------

## Phase 9 --- Reports and settings

### Reports

Potential report tabs: - Sales Summary - Product-wise Sales -
Customer-wise Sales - Payment Collection - Outstanding Balances

Filters: - Today - This Week - This Month - Custom Date Range

Requirements: - Clearly label date range. - Use mock data with
internally consistent totals. - Tables should be available alongside
charts. - Export can be a prototype CSV/print action if practical. - Do
not imply that demo values are actual shop records.

### Settings

Sections: 1. Business Profile - Business name - Address - Contact
number - Logo upload/placeholder 2. Invoice Preferences - Invoice
prefix/number format - Default notes/terms - Paper format 3. Tax
Preferences - GST registration status - GSTIN and tax defaults, only
after confirmation 4. Product Preferences - Categories - Units 5.
Payment Preferences - Accepted payment methods

Do not expose settings that have no functioning prototype behavior. Mark
backend-dependent settings as prototype-only where appropriate.

### Acceptance criteria

-   Reports are readable and filters work with mock data.
-   Settings forms validate and show saved mock state.
-   No unconfirmed tax rules are hardcoded.
-   Responsive behavior remains consistent.

### Stop point

Run full frontend test suite and production build. Present the complete
prototype to the client.

------------------------------------------------------------------------

## Phase 10 --- Frontend integration, polish, and client demo

### Objective

Make the entire frontend feel like one coherent product and prepare a
client-ready demonstration.

### Tasks

1.  Test every navigation path.
2.  Test the full journey:
    -   Add product
    -   Add customer
    -   Create bill
    -   Preview/download invoice
    -   Record partial payment
    -   Record later payment
    -   Review outstanding balance
    -   View reports
3.  Ensure mock data is consistent across all pages.
4.  Check all buttons and forms.
5.  Check responsive layouts at common desktop, tablet, and mobile
    widths.
6.  Check empty states and validation errors.
7.  Check accessibility basics:
    -   Labels
    -   Keyboard navigation
    -   Focus indicators
    -   Contrast
    -   Dialog focus behavior
8.  Remove console errors and unused code.
9.  Run tests, lint, and production build.
10. Prepare a client demo script and list of questions/decisions still
    pending.
11. Clearly state which features are visual prototypes and which
    interactions are simulated.

### Client demo script

1.  Open dashboard and explain the overview.
2.  Open Products and show how a product is saved once.
3.  Open Customers and show customer history.
4.  Create a bill by selecting a customer and products.
5.  Change quantities and show automatic calculations.
6.  Enter a partial payment and show the balance.
7.  Preview and download the sample PDF.
8.  Open the bill later and record another payment.
9.  Show outstanding balances and reports.
10. Collect feedback on terminology, fields, invoice format, and
    workflow.

### Final frontend deliverables

-   Complete responsive frontend prototype
-   Working mock-data interactions
-   Reusable UI components
-   Calculation utilities and tests
-   Sample invoice PDF/print layout
-   README with setup instructions
-   Screenshots of all major pages
-   `CLIENT_CONFIRMATIONS.md` listing all business decisions to confirm
-   A list of approved changes before backend development

### Frontend completion gate

**Do not begin backend development until the client has reviewed and
approved:**

-   Navigation and page structure
-   Product fields and units
-   Customer fields
-   Bill creation workflow
-   Invoice/PDF design
-   GST/tax behavior
-   Paid/balance presentation
-   Later-payment workflow
-   Reports and outstanding balances
-   Whether stock tracking is included

Record client feedback and update the requirements before moving to Part
B.

------------------------------------------------------------------------

# PART B --- BACKEND (ONLY AFTER CLIENT APPROVAL)

Do not execute this part during frontend development. This is the
planned sequence after the client signs off on the prototype and
business rules.

## Phase 11 --- Approved requirements and backend architecture

1.  Freeze the approved SRS and invoice rules.
2.  Define roles and permissions.
3.  Define API contracts.
4.  Design MongoDB collections and relationships.
5.  Define money storage and rounding strategy.
6.  Define invoice numbering and concurrency strategy.
7.  Define payment immutability/audit requirements.
8.  Define backup, security, and deployment requirements.

Deliverables: - Approved SRS - API contract - Data model - Security
plan - Backend implementation checklist

Stop for review before coding.

## Phase 12 --- Backend foundation and authentication

Potential implementation: - Express app structure - Environment
configuration and validation - MongoDB connection - Centralized error
handling - Request validation - Logging - Authentication - Owner/staff
roles if needed - Authorization middleware - Health endpoint - Automated
tests

Security: - Hash passwords with a suitable password hashing algorithm. -
Use secure cookie/session settings appropriate to deployment. - Validate
all inputs on the server. - Never trust frontend totals, permissions, or
payment status. - Keep secrets outside source control. - Configure CORS
and proxy behavior deliberately.

Stop after tests and review.

## Phase 13 --- Product and customer APIs

Implement: - Product create/list/detail/update/archive - Product search
and filtering - Category/unit support - Customer
create/list/detail/update - Customer search - Validation and
authorization - Indexes for common searches

Preserve historical product/customer snapshots where required so later
edits do not rewrite old bills.

Stop after tests and review.

## Phase 14 --- Billing and invoice APIs

Implement: - Draft bill creation/update - Bill validation - Bill
finalization - Unique invoice numbering - Immutable finalized bill
snapshots - Calculation service - Tax/discount/charge logic based on
approved rules - Bill list/detail/search/filter -
Cancellation/correction workflow if required

The backend must recalculate and validate totals. Never accept the
frontend's grand total as authoritative.

Use database transactions where supported and necessary to ensure bill
creation and related records remain consistent.

Stop after tests and review.

## Phase 15 --- Payments and customer outstanding ledger

Implement: - Payment recording - Multiple payments per bill - Payment
method and reference - Payment receipt generation if approved - Payment
history - Outstanding balance calculation - Customer ledger - Payment
correction/reversal with audit trail if needed

Do not silently edit or delete historical payments. Use a controlled
reversal/correction model.

Stop after tests and review.

## Phase 16 --- PDF generation and WhatsApp workflow

Implement the approved invoice template on the server or another
reliable generation service.

Requirements: - Consistent PDF output - Correct tax and payment
summary - Stable invoice numbering - Secure access to invoice
documents - Appropriate file naming - Download/print support

For WhatsApp: - Start with user-driven share/download if sufficient. -
If automated messaging is required, evaluate the official WhatsApp
Business Platform and its requirements separately. - Do not promise
automatic PDF delivery until the integration is implemented and tested.

Stop after tests and review.

## Phase 17 --- Reports and settings APIs

Implement only the reports and settings approved by the client.

Ensure report totals reconcile with bills and payments. Apply
authorization and date-range validation.

Stop after tests and review.

## Phase 18 --- Frontend/backend integration

1.  Replace mock repositories with API-backed repositories.
2.  Add loading, success, empty, and error states.
3.  Handle expired sessions.
4.  Prevent duplicate bill/payment submissions.
5.  Verify all calculations against backend responses.
6.  Test the complete end-to-end flow.
7.  Remove demo-only data and controls from production builds.

Stop after integration tests and review.

## Phase 19 --- Production readiness and deployment

1.  Separate development, test, and production databases.
2.  Configure production environment variables.
3.  Set up database indexes deliberately.
4.  Configure secure cookies, CORS, and trusted proxy settings.
5.  Verify backups and recovery approach.
6.  Add health monitoring and useful logs.
7.  Deploy backend and frontend.
8.  Create the production owner account securely.
9.  Run smoke tests using production-safe test records.
10. Verify PDF generation and download.
11. Verify payment records and outstanding balances.
12. Document rollback and support procedures.

Never run destructive tests or test cleanup scripts against production.

------------------------------------------------------------------------

# 6. Core data concepts to preserve in the design

The exact schema must be finalized in Part B, but the architecture
should account for these entities:

### Product

-   Name
-   Category
-   Unit
-   Selling rate
-   Optional purchase rate
-   Optional stock
-   Active status

### Customer

-   Name
-   Mobile
-   Address
-   Optional GST details
-   Notes

### Bill

-   Bill number
-   Type (quotation/invoice, if both are approved)
-   Customer reference
-   Customer snapshot
-   Product line snapshots
-   Quantity/unit/rate snapshots
-   Discount/tax/charge breakdown
-   Subtotal
-   Grand total
-   Total paid (derived from payments or safely maintained
    transactionally)
-   Balance due
-   Status
-   Created/finalized timestamps

### Payment

-   Bill reference
-   Amount
-   Payment method
-   Payment date
-   Reference/note
-   Created by
-   Audit metadata

### Business settings

-   Business identity/contact details
-   Logo
-   Invoice preferences
-   Approved tax configuration
-   Units/categories
-   Payment methods

### Historical data rule

Changing a product's current name or rate must not alter a previously
finalized bill. The bill should preserve the product description, unit,
rate, quantity, and applicable tax values that were used when it was
issued.

------------------------------------------------------------------------

# 7. Testing standards

Every phase must include appropriate tests.

### Frontend

-   Component tests for important forms and workflows.
-   Unit tests for calculation utilities.
-   Validation tests.
-   Payment status tests.
-   Responsive/manual UI checks.
-   Production build.

### Calculation test examples

1.  Quantity 50 × rate ₹380 = ₹19,000.
2.  Quantity 10 × rate ₹850 = ₹8,500.
3.  Subtotal ₹27,500.
4.  Amount paid ₹15,000.
5.  Balance due ₹12,500.
6.  Status is Partially Paid.
7.  Later payment ₹12,500 makes balance zero and status Paid.
8.  Zero payment with a positive balance is Unpaid.
9.  Negative quantity/rate/payment is rejected.
10. Overpayment is rejected unless approved.

### Backend

-   Unit tests for services and calculations.
-   API integration tests.
-   Authorization tests.
-   Validation tests.
-   Duplicate invoice number/concurrency tests.
-   Payment history and reversal tests.
-   Database transaction tests.
-   Production safety tests.

Do not claim a test passed unless it was actually run and its result was
observed.

------------------------------------------------------------------------

# 8. Rules for working with Claude --- mandatory

Use Claude as the implementation assistant, but keep the project
controlled and reviewable.

## One phase at a time

For every phase:

1.  Read this document and the current repository.
2.  Work only on the requested phase.
3.  Do not implement later phases opportunistically.
4.  Do not change unrelated files.
5.  Do not rewrite working architecture without a clear reason.
6.  Do not add backend code during Part A.
7.  Do not invent client business rules.
8.  Use mock data only until backend approval.
9.  Run the relevant tests and production build.
10. Report exact changed files, commands run, and results.
11. Explain any unresolved issue honestly.
12. Stop and wait for explicit approval.

## Required completion report from Claude

At the end of each phase, Claude must provide:

-   Phase completed
-   Summary of implementation
-   Exact files created/modified/deleted
-   Dependencies added/removed and why
-   Tests run and exact pass/fail results
-   Lint/build results
-   Known issues or limitations
-   Manual steps needed
-   Screenshots or a short demonstration where useful
-   Confirmation that no later phase was started

## Do not

-   Do not build the entire application in one prompt.
-   Do not skip tests.
-   Do not silently change requirements.
-   Do not invent GST details, invoice legal fields, business identity,
    or actual customer data.
-   Do not create a separate Brand field.
-   Do not treat a partial payment as a discount.
-   Do not overwrite the original invoice when a later payment is
    recorded.
-   Do not add stock management unless the client approves it.
-   Do not add a WhatsApp API integration without explicit approval and
    a confirmed business need.
-   Do not expose secrets or commit `.env` files.
-   Do not deploy or connect a production database during frontend
    prototyping.

------------------------------------------------------------------------

# 9. Master prompt to start Claude

Use this prompt to begin the project. After Claude completes Phase 0,
review its report before asking it to proceed to Phase 1.

> You are the senior frontend architect and implementation engineer for
> the Sarthak Traders Billing & Business Management System.
>
> Read the complete `SARTHAK_TRADERS_BUILD_PLAN.md` before doing
> anything. Follow its requirements, architecture guidance, visual
> direction, phase boundaries, and completion gates.
>
> We are following a frontend-first strategy. The client must review and
> approve the complete frontend prototype before any backend development
> begins.
>
> Start with **Phase 0 only: Repository inspection and implementation
> plan**.
>
> Do not start Phase 1 or implement any application pages yet. Do not
> create a backend, database, API, authentication server, or deployment
> setup. Do not add dependencies until you have inspected the repository
> and explained why they are needed.
>
> Inspect the existing files and report: 1. Current repository structure
> and technology. 2. Existing reusable code and dependencies. 3. Any
> risks or issues. 4. Recommended frontend structure. 5. Proposed routes
> and reusable components. 6. Exact commands for running, testing, and
> building the frontend. 7. A concise Phase 1 implementation plan.
>
> Preserve existing working code. Use JavaScript/JSX, not TypeScript.
>
> At the end, provide the required completion report described in the
> build plan and stop. Wait for my approval before proceeding.

## 10. Phase-by-phase prompts after Phase 0

After reviewing and approving Phase 0, ask Claude:

-   **Phase 1:** "Implement Phase 1 only --- design system, application
    shell, responsive sidebar, reusable UI components, and placeholder
    routes. Follow the build plan. Test and report. Stop."
-   **Phase 2:** "Implement Phase 2 only --- Dashboard with internally
    consistent mock data and working interactions. Test and report.
    Stop."
-   **Phase 3:** "Implement Phase 3 only --- Product management with no
    Brand field. Test and report. Stop."
-   **Phase 4:** "Implement Phase 4 only --- Customer management. Test
    and report. Stop."
-   **Phase 5:** "Implement Phase 5 only --- Bill list and bill detail
    with payment history. Test and report. Stop."
-   **Phase 6:** "Implement Phase 6 only --- Create bill workflow and
    tested calculations. Test and report. Stop."
-   **Phase 7:** "Implement Phase 7 only --- PDF invoice preview, sample
    invoice, print/download, and prominent Paid/Balance summary. Test
    and report. Stop."
-   **Phase 8:** "Implement Phase 8 only --- Payments and outstanding
    balances, including multiple payments per bill. Test and report.
    Stop."
-   **Phase 9:** "Implement Phase 9 only --- Reports and Settings. Test
    and report. Stop."
-   **Phase 10:** "Implement Phase 10 only --- full frontend
    integration, responsive/accessibility polish, end-to-end mock
    workflow, and client demo readiness. Test and report. Stop."

Only move forward after reviewing the previous phase. If a phase reveals
a requirement that needs client input, record it in
`CLIENT_CONFIRMATIONS.md` and ask rather than guessing.

------------------------------------------------------------------------

# 11. Definition of success

The frontend prototype is ready to show the client when the owner can
demonstrate this complete journey without a backend:

1.  Open the dashboard.
2.  Add a product such as UltraTech Cement PPC.
3.  Add a customer.
4.  Create a bill using saved products.
5.  Change quantities and rates and see calculations update.
6.  Enter an amount paid that is less than the grand total.
7.  See the correct balance due and Partially Paid status.
8.  Preview and download/print a professional sample invoice.
9.  Reopen the bill and record a later payment.
10. See the updated payment history and outstanding balance.
11. Review sales and outstanding reports.

The client approves the workflow, invoice format, and business rules.
Only then should backend development begin.

**Final guiding principle:** Build a simple, dependable billing product
that removes the shop owner's repetitive WhatsApp typing and calculation
work. Do not add complexity merely because it is technically possible.
