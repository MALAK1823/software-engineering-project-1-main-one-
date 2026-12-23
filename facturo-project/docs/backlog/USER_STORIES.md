# Facturo — User Stories

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** User Stories  
**Version:** 1.0  
**Status:** Initial backlog definition  
**Owner:** Product Owner  
**Related documents:** `REQUIREMENTS.md`, `REQUIREMENTS_TRACEABILITY.md`, `STAKEHOLDERS_AND_ROLES.md`

---

## 1. Purpose

This document translates the functional requirements of Facturo into user stories describing the needs of the different users of the platform.

Each user story follows the standard format:

**As a [type of user], I want [a capability], so that [a benefit].**

These stories provide a user-oriented foundation for the Product Backlog and will be refined with acceptance criteria before implementation.

## 2. User Roles

The following roles are considered in the initial analysis:

| Role ID | User Role | General Responsibility |
|---|---|---|
| ROLE-01 | Application Administrator | Manages application configuration and user accounts. |
| ROLE-02 | BK FIRE Manager | Supervises business activities and financial information. |
| ROLE-03 | Invoice Preparer | Prepares invoices and related documents. |
| ROLE-04 | Invoice Approver | Reviews, approves or rejects invoices. |
| ROLE-05 | Site Manager | Provides project progress and work-related information. |

**Important:** These are working role categories based on the initial analysis. Their exact names, assignments and permissions must be confirmed with BK FIRE. A person may hold more than one responsibility.

## 3. User Stories

### Epic 1 — Authentication and User Management

**Related requirements:** FR-14, FR-15 (FR-14: user accounts/permissions/settings; FR-15: authentication and security)

| ID | User Story | Priority |
|---|---|---|
| US-001 | As a Facturo user, I want to log in securely so that I can access the platform. | Must |
| US-002 | As a Facturo user, I want to log out so that my account is protected when I finish using the application. | Must |
| US-003 | As an application administrator, I want to create user accounts so that authorized employees can access Facturo. | Must |
| US-004 | As an application administrator, I want to assign roles to users so that their access reflects their responsibilities. | Must |
| US-005 | As an application administrator, I want to update or deactivate user accounts so that access remains controlled when employee responsibilities change. | Should |

### Epic 2 — Customer Management

**Related requirements:** FR-02 (Customer records); secondary: FR-13 for global search/navigation

| ID | User Story | Priority |
|---|---|---|
| US-006 | As an authorized user, I want to create customer records so that customer information is centralized. | Must |
| US-007 | As an authorized user, I want to view customer details so that I can consult relevant business information. | Must |
| US-008 | As an authorized user, I want to update customer information so that records remain accurate. | Should |
| US-009 | As an authorized user, I want to find customers using search so that I can access their records quickly. | Should |

### Epic 3 — Project and Contract Management

**Related requirements:** FR-03 (Projects, contracts and progress)

| ID | User Story | Priority |
|---|---|---|
| US-010 | As an authorized user, I want to create a project linked to a customer so that project information is organized centrally. | Must |
| US-011 | As an authorized user, I want to record contract information for a project so that invoicing can rely on the relevant contractual data. | Must |
| US-012 | As an authorized user, I want to view project details so that I can monitor its information and financial situation. | Must |
| US-013 | As an authorized user, I want to update project information so that the platform reflects the latest approved information. | Should |

### Epic 4 — Work Progress and Situations

**Related requirements:** FR-03, FR-05 (FR-03: progress status/project tracking; FR-05: work statements/attachements and progressive invoicing inputs)

| ID | User Story | Priority |
|---|---|---|
| US-014 | As a site manager, I want to record project progress so that completed work can be documented. | Must |
| US-015 | As a site manager, I want to prepare or submit work statements so that the invoicing team can use them as supporting information. | Must |
| US-016 | As an authorized user, I want to consult submitted work statements so that I can monitor the progress of invoicing-related documentation. | Should |

### Epic 5 — Advance Management

**Related requirements:** FR-04 (Advances and recovery)

| ID | User Story | Priority |
|---|---|---|
| US-017 | As an authorized user, I want to record an advance associated with a project or contract so that advance payments can be tracked. | Must |
| US-018 | As an invoice preparer, I want to consult recorded advances so that I can consider them when preparing invoices. | Must |
| US-019 | As an authorized user, I want to track advance recovery so that the remaining amount can be monitored. | Must |

### Epic 6 — Invoice Preparation and Generation

**Related requirements:** FR-05, FR-06 (FR-05: progressive/final invoicing and advance deduction; FR-06: invoice creation/generation/PDF); secondary: FR-04 contract/advance information

| ID | User Story | Priority |
|---|---|---|
| US-020 | As an invoice preparer, I want to prepare and save an invoice draft using customer and project information so that invoice data is consistent and can be completed before submission. | Must |
| US-021 | As an invoice preparer, I want to prepare a progressive invoice based on the relevant work statement so that completed work can be billed without invoicing the same completed work more than once. | Must |
| US-022 | As an invoice preparer, I want to consult the contract and advance information associated with a project so that the invoice reflects the applicable business rules. | Must |
| US-023 | As an invoice preparer, I want to prepare a final invoice so that the invoicing process can be completed when appropriate. | Must |
| US-024 | As an authorized user, I want to generate a printable invoice document so that it can be signed and stamped through the company's existing process. | Must |

### Epic 7 — Invoice Validation Workflow

**Related requirements:** FR-07 (Invoice validation and approval workflow); secondary: FR-11 for workflow notifications

| ID | User Story | Priority |
|---|---|---|
| US-025 | As an invoice preparer, I want to submit a prepared invoice for validation so that it can be reviewed by an authorized approver. | Must |
| US-026 | As an invoice approver, I want to review submitted invoices so that I can check their information before approval. | Must |
| US-027 | As an invoice approver, I want to approve an invoice so that it can proceed to the next authorized stage. | Must |
| US-028 | As an invoice approver, I want to reject an invoice with a reason so that the preparer knows what needs correction. | Must |
| US-029 | As an invoice preparer, I want to consult rejected invoices and their rejection reasons so that I can correct and resubmit them. | Must |

### Epic 8 — Payment Tracking

**Related requirements:** FR-08 (Payment recording and outstanding balances)

| ID | User Story | Priority |
|---|---|---|
| US-030 | As an authorized user, I want to record a payment received outside Facturo so that the platform reflects actual payments. | Must |
| US-031 | As an authorized user, I want to consult payment history so that I can follow payments associated with invoices. | Should |
| US-032 | As an authorized user, I want to view outstanding invoice balances so that unpaid amounts can be monitored. | Must |

### Epic 9 — Credit Notes and Corrections

**Related requirements:** FR-09 (Credit notes and corrections)

| ID | User Story | Priority |
|---|---|---|
| US-033 | As an authorized user, I want to record an invoice correction so that errors can be handled through a controlled process. | Should |
| US-034 | As an authorized user, I want to manage credit-note information so that invoice adjustments can be documented. | Should |

### Epic 10 — Document Management

**Related requirements:** FR-10 (Documents and archiving); secondary: FR-03 project-associated documents

| ID | User Story | Priority |
|---|---|---|
| US-035 | As an authorized user, I want to attach documents to a project so that supporting information is centralized. | Should |
| US-036 | As an authorized user, I want to consult documents associated with a customer, project or invoice so that I can find the necessary information. | Should |

### Epic 11 — Notifications and Reminders

**Related requirements:** FR-11 (Notifications and reminders)

| ID | User Story | Priority |
|---|---|---|
| US-037 | As an invoice approver, I want to be informed when an invoice is submitted for validation so that I can review it. | Could |
| US-038 | As an invoice preparer, I want to be informed when an invoice is rejected so that I can correct it. | Could |
| US-039 | As an authorized user, I want to receive relevant reminders about outstanding payments so that follow-up can be organized. | Could |

### Epic 12 — Dashboard, Reports and Search

**Related requirements:** FR-01, FR-12, FR-13 (FR-01: dashboard/financial overview; FR-12: reports/analysis/exports; FR-13: search and navigation)

| ID | User Story | Priority |
|---|---|---|
| US-040 | As a BK FIRE manager, I want to consult a dashboard showing relevant financial indicators so that I can monitor the company's activity. | Must |
| US-041 | As a BK FIRE manager, I want to consult project and invoice information so that I can follow their financial situation. | Must |
| US-042 | As an authorized user, I want to generate reports so that I can analyze and share relevant information. | Should |
| US-043 | As an authorized user, I want to search for invoices and projects so that I can find records quickly. | Should |

### Epic 13 — Audit and Traceability

**Related requirements:** FR-14, FR-15 (FR-14: permissions/settings enforcement; FR-15: history/security/traceability); secondary: cross-cutting requirements in `REQUIREMENTS.md` §5

*Note:* System-level audit traceability (recording who performed a sensitive action, when, what action occurred, and the affected record/relevant changes) is mandatory for MVP per FR-15/MVP scope. US-044 covers a user-facing consultation interface over recorded history; it does not define the underlying mandatory recording mechanism.

| ID | User Story | Priority |
|---|---|---|
| US-044 | As an authorized manager, I want to consult the history of relevant actions so that important changes can be traced. | Should |
| US-045 | As an application administrator, I want to manage access according to approved permissions so that sensitive information is protected. | Must |

## 4. Priority Definitions

The priorities use the MoSCoW method:

- **Must:** Essential for the initial usable product.
- **Should:** Important but not essential for the first release.
- **Could:** Desirable if time and resources permit.
- **Won't (this release):** Not planned for the current release.

The priorities above are preliminary Product Owner proposals and must be reviewed against the agreed MVP scope, stakeholder needs and development constraints.

## 5. Refinement and Validation Rules

Before a user story is selected for implementation, it should:

1. Have a unique identifier.
2. Describe a real user need and expected benefit.
3. Be linked to one or more functional requirements.
4. Have clear and testable acceptance criteria.
5. Have its role and permission assumptions clarified.
6. Be sufficiently understood by the development team.
7. Have dependencies and relevant business rules identified.

Stories involving financial calculations, invoice approval, advance recovery, legal invoice information or role permissions must not be considered fully specified until the relevant business rules and authorizations are confirmed by BK FIRE.

## 6. Open Questions

The following questions require clarification before the affected stories can be finalized:

- What are the exact user types in BK FIRE, and can one employee hold multiple roles?
- Which roles can create, edit, submit, approve, reject, issue or cancel invoices?
- Can an invoice approver also prepare invoices?
- Who can record or modify payments and advances?
- Which project information can site managers access?
- What are the exact approval stages?
- What is the relationship between Facturo and the existing Fatora software?
- Which notifications are required, and through which channels?

## 7. Maintenance

The Product Owner is responsible for maintaining and refining this document as stakeholder needs become clearer.

When a story is added, modified, split or removed:
- update its ID and requirement references where necessary;
- record significant scope or business-rule decisions;
- update the Product Backlog and traceability matrix;
- ensure acceptance criteria and tests remain aligned.

---

**Document status:** Initial user-story baseline. Stories and priorities remain subject to refinement and confirmation. This document does not, by itself, establish that any functionality has been implemented or accepted.
