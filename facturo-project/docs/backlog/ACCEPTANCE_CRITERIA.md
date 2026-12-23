# Facturo — Acceptance Criteria

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** Acceptance Criteria  
**Version:** 1.0  
**Status:** Initial baseline — subject to refinement  
**Owner:** Product Owner  
**Related documents:** `REQUIREMENTS.md`, `REQUIREMENTS_TRACEABILITY.md`, `USER_STORIES.md`

---

## 1. Purpose

This document defines the conditions that a user story must satisfy to be considered correctly implemented.

Acceptance criteria:
- Clarify the expected behavior of each functionality.
- Establish a shared understanding between the Product Owner and the development team.
- Provide a basis for functional testing.
- Help the Product Owner review and accept or reject completed work.

Acceptance criteria must be clear, observable and testable.

## 2. Acceptance Criteria Format

The following structure is used:

**Given** — the initial context or condition.

**When** — the user performs an action.

**Then** — the expected result.

Example:

- Given that an authorized user is logged in,
- When the user opens the customer list,
- Then the system displays the customers that the user is authorized to access.

## 3. Authentication and User Management

### US-001 — Secure login

- Given that a registered and active user has valid credentials,
- When the user submits the login form,
- Then the system authenticates the user and grants access according to the assigned permissions.
- Given that the credentials are invalid,
- When the user attempts to log in,
- Then the system denies access and displays an appropriate error message.
- Given that a user account is inactive,
- When the user attempts to log in,
- Then access is denied.

### US-002 — Logout

- Given that a user is authenticated,
- When the user logs out,
- Then the session is terminated and protected pages are no longer accessible without authentication.

### US-003 — Create user account

- Given that an authorized administrator is logged in,
- When the administrator submits valid user information,
- Then the system creates the account.
- Given that mandatory information is missing or invalid,
- When the administrator submits the form,
- Then the system rejects the submission and identifies the validation errors.

### US-004 — Assign user role

- Given that an authorized administrator is managing a user,
- When the administrator assigns an available role,
- Then the system saves the role assignment.
- When the user accesses the platform afterwards,
- Then access is governed by the permissions associated with that role.

### US-005 — Update or deactivate user account

- Given that an authorized administrator selects an existing user,
- When the administrator updates permitted account information,
- Then the system saves the changes.
- When the administrator deactivates an account,
- Then the account can no longer be used to access Facturo.

## 4. Customer Management

### US-006 — Create customer

- Given that an authorized user opens customer management,
- When the user submits a customer form containing valid mandatory information,
- Then the system creates and stores the customer record.
- Given that mandatory fields are missing or invalid,
- When the form is submitted,
- Then the system displays validation errors and does not create an invalid record.

### US-007 — View customer details

- Given that an authorized user selects a customer,
- When the customer record is opened,
- Then the system displays the available customer information permitted for that user.

### US-008 — Update customer information

- Given that an authorized user has permission to edit a customer,
- When the user saves valid changes,
- Then the system updates the customer record.
- Changes must not silently overwrite unrelated information.

### US-009 — Search customers

- Given that an authorized user has access to customer records,
- When the user enters a search term,
- Then the system displays matching accessible customer records.
- When no matching record exists,
- Then the system displays an appropriate empty-state message.

## 5. Project and Contract Management

### US-010 — Create project

- Given that an authorized user has selected an existing customer,
- When the user submits valid project information,
- Then the system creates the project and associates it with that customer.

### US-011 — Record contract information

- Given that an authorized user opens a project,
- When the user records valid contract information,
- Then the contract information is associated with the correct project.
- The system must validate required fields according to the agreed contract data rules.

### US-012 — View project details

- Given that a user is authorized to access a project,
- When the user opens its details,
- Then the system displays the project information and related records available to that role.

### US-013 — Update project information

- Given that a user has permission to update a project,
- When valid changes are submitted,
- Then the system saves the updated information.

## 6. Work Progress and Situations

### US-014 — Record project progress

- Given that a site manager is authorized to access a project,
- When the manager submits valid progress information,
- Then the system records that information against the correct project.

### US-015 — Submit work statement

- Given that the required work information is available,
- When an authorized site manager submits a work statement,
- Then the system stores it and makes it available to the appropriate authorized users.
- The system must identify the project associated with the statement.

### US-016 — Consult work statements

- Given that work statements exist for a project,
- When an authorized user opens the relevant project,
- Then the system displays the accessible work statements and their available statuses.

## 7. Advance Management

### US-017 — Record an advance

- Given that an authorized user opens a project or contract,
- When the user records valid advance information,
- Then the system stores the advance against the correct project or contract.

### US-018 — Consult advances

- Given that an invoice preparer has permission to access advance information,
- When the preparer opens the relevant project,
- Then the system displays the recorded advances and available recovery information.

### US-019 — Track advance recovery

- Given that an advance has been recorded,
- When an authorized user consults its recovery information,
- Then the system displays the recorded recovery amounts and remaining balance according to the confirmed BK FIRE business rules.
- The system must not apply an unconfirmed recovery formula.

## 8. Invoice Preparation and Generation

### US-020 - Prepare and save invoice draft

- Given that the relevant customer and project information exists,
- When an authorized invoice preparer creates an invoice and saves it as a draft before submission,
- Then the system preserves the entered invoice information so the draft can be completed later.
- Draft saving is distinct from submission: saving a draft does not mean the invoice has been submitted for validation.

- Given that a saved invoice draft exists,
- When an authorized preparer reopens the draft,
- Then the previously entered information is available and the preparer can continue preparation.

- Given that an invoice draft is being submitted for validation,
- When the preparer requests submission,
- Then the system validates the mandatory fields required for submission before allowing submission.
- Mandatory fields/conditions for saving drafts (if any), draft retention, and permissions to edit/delete other users' drafts are not assumed and must be confirmed by BK FIRE where applicable.

### US-021 - Prepare progressive invoice without duplicate invoicing

- Given that an eligible work statement exists,
- When an authorized invoice preparer prepares a progressive invoice,
- Then the invoice is associated with the correct project and supporting work statement.
- Calculations must follow the business rules confirmed by BK FIRE.

- Given that previously invoiced work or amounts exist for the relevant project/contract context,
- When the preparer prepares or validates a progressive invoice,
- Then the system checks the previously invoiced work/amounts against the work/amounts being invoiced and prevents duplicate billing of the same completed work according to the business rule confirmed by BK FIRE.
- This check must not be reduced to merely displaying previously invoiced amounts; it must produce a validation/control outcome.

- Given that an attempted progressive invoice would duplicate previously invoiced work or amounts,
- When the system performs the duplicate-invoicing check,
- Then the system provides a clear validation/control outcome that identifies the duplication issue sufficiently for the preparer to understand what needs review.
- The system's subsequent handling (for example blocking, warning, correction flow, or an authorized exception) must follow the business rule confirmed by BK FIRE; no specific handling is assumed.

- **Dependencies for final acceptance (BK FIRE confirmation required):** what constitutes "same completed work" (e.g., work statement/amount/quantity/milestone basis), the calculation/allocation method, and the permitted handling when duplication is detected (e.g., block/correction flow/exception rules). No hard-stop vs. override behavior or exception permissions are assumed.

### US-022 — Consider contract and advance information

- Given that contract and advance information exists,
- When an invoice preparer prepares an invoice,
- Then the relevant information is available for invoice preparation.
- Any automatic calculation must use confirmed business rules.

### US-023 - Prepare final invoice

- Given that a project has reached the conditions required for final invoicing,
- When an authorized preparer creates a final invoice,
- Then the system prepares the invoice using the applicable project and contract information.
- The conditions for final invoicing must follow confirmed BK FIRE rules.
- Previously invoiced progressive amounts/work must be considered so that the final invoice does not duplicate work already invoiced; the applicable control follows the confirmed BK FIRE business rule (see US-021 dependency).

### US-024 — Generate printable invoice

- Given that an invoice has reached the status allowing document generation,
- When an authorized user requests its printable document,
- Then the system generates a document containing the required invoice information.
- The document must be readable and suitable for the company's required signature and stamp process.

**Pending clarification (FR-06 — configurable invoice templates):** The existing US-024 acceptance criteria above cover printable invoice generation. They do **not** establish that template configurability is implemented. The meaning and scope of "configurable invoice templates" remain undefined (configurable elements, document-type differences, permissions/workflow, MVP vs later release). Additional acceptance criteria must be defined only after BK FIRE clarification; no template-configuration capability is assumed.

### Proposed numbering acceptance criteria (FR-06 / BR-INV-03) — Proposed, pending BK FIRE validation

The following criteria are a **proposed AC structure** for existing stories. They do **not** represent BK FIRE approval, do **not** invent numbering rules, and are **not fully testable** until BK FIRE validates the relevant business decisions. Final acceptance of any numbering behavior remains blocked pending BK FIRE confirmation.

**Linked stories:** US-020, US-024 (primary); US-025, US-029, US-034 (related where applicable).

#### US-020 (related) — Invoice number assignment/recording (proposed)

- Given that an invoice is created or reaches the BK FIRE-confirmed numbering event (**assignment timing TBD — pending BK FIRE validation**),
- When the system handles invoice numbering,
- Then the system assigns or records a unique invoice number according to the approved numbering convention (format/scope/reset TBD — pending BK FIRE validation).
- The assigned/recorded number must remain traceable to the invoice record (who/when/what action — audit detail level TBD pending BK FIRE validation).

- Given that a numbering convention/rule has not been confirmed by BK FIRE,
- When the numbering behavior is reviewed for acceptance,
- Then this criterion cannot receive final acceptance; the missing business rule must be recorded as a blocking dependency.

#### US-024 (related) — Invoice number on generated document (proposed)

- Given that an invoice has an assigned/recorded official number (per BK FIRE-confirmed rule),
- When an authorized user generates the printable invoice document,
- Then the generated document displays that invoice number consistently with the invoice record.
- Final acceptance is blocked until BK FIRE confirms the numbering convention and document placement/format requirements.

#### US-025 / US-029 (related) — Workflow traceability around numbering (proposed, where applicable)

- Given that an invoice moves through submission/approval/issuance workflow steps,
- When numbering is assigned or referenced during those steps,
- Then the system preserves traceability of the numbering event and workflow status according to the confirmed BK FIRE rule.
- Whether numbering occurs at submission, approval, issuance, or another event is **TBD — pending BK FIRE validation**; this criterion is not fully testable until confirmed.

#### US-034 / cancellation-void context (related) — Credit notes and cancelled/voided references (proposed)

- Given that a credit note is created or an invoice is cancelled/voided under a BK FIRE-confirmed rule,
- When numbering/reference handling is required,
- Then the credit note/invoice follows the BK FIRE-approved numbering/reference rule.
- Interview evidence (reported, not a formally approved detailed rule): BK FIRE indicated corrections/cancellations may be handled via a credit note (*facture d'avoir*) and a new invoice may then be prepared if needed. Proposed system behavior (pending BK FIRE validation): where applicable, a credit note may include a traceable reference/link to the original invoice.
- Whether such a reference/link is mandatory, whether credit notes use a separate or same sequence, how cancelled/voided numbers are treated (retained/voided/reused — no policy assumed), and the exact reference fields are **TBD — pending BK FIRE validation**.
- Final acceptance is blocked until BK FIRE confirms cancellation/void and credit-note numbering/reference rules.

## 9. Invoice Validation Workflow

### US-025 — Submit invoice for validation

- Given that an invoice is prepared and satisfies the submission conditions,
- When an authorized preparer submits it,
- Then the invoice enters the configured validation workflow.
- The system records the submission and its status.

### US-026 — Review invoice

- Given that an invoice is awaiting validation,
- When an authorized approver opens it,
- Then the system displays the invoice information needed for review.

### US-027 — Approve invoice

- Given that an invoice is awaiting validation,
- When an authorized approver approves it,
- Then the system records the approval and updates the invoice status according to the configured workflow.
- The system records the responsible user and relevant action history.

### US-028 — Reject invoice

- Given that an invoice is awaiting validation,
- When an authorized approver rejects it and provides a reason,
- Then the system records the rejection and makes the reason available to authorized users.
- The invoice must not be treated as approved.

### US-029 — Correct and resubmit invoice

- Given that an invoice has been rejected,
- When an authorized preparer corrects it and resubmits it,
- Then the system makes it available for validation again.
- The previous rejection information must remain traceable.

## 10. Payment Tracking

### US-030 — Record payment

- Given that an invoice exists,
- When an authorized user records a valid payment received outside Facturo,
- Then the payment is associated with the correct invoice.
- The system validates the required payment information.

### US-031 — Consult payment history

- Given that payments have been recorded for an invoice,
- When an authorized user opens the payment history,
- Then the system displays the available payment records in a clear order.

### US-032 — View outstanding balances

- Given that invoice and payment information exists,
- When an authorized user consults the outstanding balance,
- Then the system displays the amount due based on recorded invoice and payment data.
- The calculation must follow the confirmed financial rules.

## 11. Credit Notes and Corrections

### US-033 — Record invoice correction

- Given that an authorized user has permission to correct an invoice,
- When the user submits a correction according to the approved process,
- Then the system records the correction and preserves the relevant history.

### US-034 — Manage credit-note information

- Given that a credit note is required under the approved business process,
- When an authorized user records its information,
- Then the system associates it with the relevant invoice and stores the required information.

## 12. Document Management

### US-035 — Attach project document

- Given that an authorized user opens a project,
- When the user uploads an allowed document,
- Then the system stores the document and associates it with the correct project.
- The system validates allowed file types and size according to configured rules.

### US-036 — Consult associated documents

- Given that documents are associated with a customer, project or invoice,
- When an authorized user opens the relevant record,
- Then the system displays only documents the user is permitted to access.

## 13. Notifications and Reminders

### US-037 — Notify approver

- Given that an invoice is submitted for validation,
- When the submission is successfully recorded,
- Then the configured notification is sent to the relevant authorized approver, if notifications are enabled.

### US-038 — Notify preparer about rejection

- Given that an invoice is rejected,
- When the rejection is recorded,
- Then the relevant preparer is notified through the configured channel, if notifications are enabled.

### US-039 — Payment reminders

- Given that an invoice has an outstanding balance,
- When a configured reminder condition is met,
- Then the relevant authorized user receives the reminder through the approved channel.

## 14. Dashboard, Reports and Search

### US-040 — Consult dashboard

- Given that a manager is authorized to access the dashboard,
- When the manager opens it,
- Then the system displays the agreed financial and operational indicators based on available data.

### US-041 — Consult project and invoice situation

- Given that project and invoice records exist,
- When an authorized manager consults their situation,
- Then the system displays relevant information and statuses according to the manager's permissions.

### US-042 — Generate reports

- Given that an authorized user selects an available report,
- When the user requests its generation,
- Then the system generates the report using the available data and agreed format.

### US-043 — Search invoices and projects

- Given that an authorized user has access to invoice and project records,
- When the user searches using supported criteria,
- Then the system displays matching accessible records.

## 15. Audit and Traceability

### US-044 — Consult action history

- Given that relevant actions have been recorded,
- When an authorized manager consults the history,
- Then the system displays the available action records, including the responsible user and action details where required.

### US-045 — Enforce approved permissions

- Given that a user has a defined role,
- When the user attempts to access a function or record,
- Then the system permits or denies the action according to the approved permission configuration.
- Unauthorized actions must not expose protected information or modify restricted records.

## 16. General Acceptance Principles

The following principles apply across the stories:

1. **Authorization:** Users can only access functions and records permitted by their assigned roles.
2. **Validation:** Mandatory fields and invalid inputs are handled clearly.
3. **Data integrity:** Records must remain consistent after creation and modification.
4. **Traceability:** Important financial and workflow actions must be recorded where required.
5. **Usability:** Success, error and empty states must be communicated clearly.
6. **Business-rule compliance:** Financial calculations and invoice workflows must follow rules confirmed by BK FIRE.
7. **Testing:** Acceptance criteria must be verified using appropriate test evidence before a story is accepted.

## 17. Open Decisions

The following details must be confirmed before the affected criteria can be finalized:

- Exact permissions for each BK FIRE user type.
- Invoice numbering and legal invoice information.
- Tax rates, stamp duty and other deductions.
- Advance recovery calculations.
- Retention and guarantee rules.
- Conditions for final invoicing.
- Approval stages and authorized approvers.
- Fatora coexistence, replacement or data exchange.
- Notification channels and reminder conditions.
- Document storage and file restrictions.

## 18. Maintenance and Acceptance

The Product Owner maintains this document as user stories evolve.

When a story changes, its acceptance criteria must be reviewed and updated. The Product Owner reviews completed functionality against these criteria and records acceptance or rejection with supporting evidence.

**Document status:** Initial acceptance-criteria baseline. Criteria involving unconfirmed business rules or permissions remain subject to clarification and validation with BK FIRE.
