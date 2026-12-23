# Facturo — MVP Scope

## 1. Document Information

| Field | Value |
|---|---|
| Project | Facturo |
| Company | BK FIRE |
| Document | MVP Scope |
| Version | 1.1 |
| Status | Proposed — Pending BK FIRE Validation |
| Prepared by | Product Owner |
| Validation | Not yet formally validated |
| Validation date | To be completed after BK FIRE approval |

> **Validation notice:** This document represents the proposed MVP scope based on the collected requirements and current backlog prioritization. It must not be considered formally approved by BK FIRE until the company validates it.

---

## 2. MVP Objective

The objective of the Facturo MVP is to provide BK FIRE with an internal platform to centralize and manage the essential operations related to:

- Customers and projects.
- Contracts and financial information.
- Work progress and work situations (*attachements de travaux*).
- Advances received from customers.
- Invoice preparation, validation and generation.
- Payments received and outstanding balances.
- Essential financial monitoring.
- User access control and activity traceability.

The MVP should support the main invoicing lifecycle, from project and contract information to invoice preparation, approval, PDF generation and payment tracking.

---

## 3. MVP Scope and Priorities

The MVP scope follows the MoSCoW prioritization defined in `PRIORITIZATION.md`.

### 3.1 Must Have — Essential MVP Features

These functionalities are considered essential for the first usable version.

| Epic | Feature | Description |
|---|---|---|
| EP-01 | Authentication and User Management | Secure login and user access management. |
| EP-02 | Customer Management | Create, view and manage customer information. |
| EP-03 | Project and Contract Management | Manage projects, contracts and their financial information. |
| EP-04 | Work Progress and Situations | Record and manage work progress and related situations (*attachements de travaux*). |
| EP-05 | Advance Management | Record and track advances received from customers. |
| EP-06 | Invoice Preparation and Generation | Prepare progressive and final invoices and generate printable invoice documents. |
| EP-07 | Invoice Validation Workflow | Support invoice review, validation, rejection and correction according to confirmed BK FIRE procedures. |
| EP-08 | Payment Tracking | Record payments received outside the platform and monitor outstanding balances. |
| EP-12A | Essential Dashboard and Monitoring | Display essential project and financial indicators. |
| EP-14 | Audit and Traceability | Record and preserve required audit information for sensitive operations, including who performed an action, when, what action occurred, and the affected record/relevant changes. |

**Important business requirement — advance deduction:**

Facturo must support the **automatic deduction of customer advances according to the calculation rule confirmed by BK FIRE** when preparing the relevant invoices.

The exact calculation formula, deduction conditions and applicable cases must be confirmed by BK FIRE before implementation is considered complete.

**Audit traceability clarification (EP-14):**

- **Mandatory for MVP:** system-level audit traceability for sensitive operations (record and preserve who performed an action, when, what action occurred, and the affected record/relevant changes).
- **US-045 (Must):** permission enforcement / access control according to approved permissions.
- **US-044 (Should):** dedicated user-facing action-history consultation interface. This interface is not mandatory for MVP unless BK FIRE confirms otherwise; the underlying audit recording remains mandatory regardless.

### 3.2 Should Have — Important but Not Essential for the First MVP

These features are valuable but may be delivered after the essential MVP functionalities, depending on development capacity and company priorities.

| Epic | Feature | Description |
|---|---|---|
| EP-09 | Credit Notes and Corrections | Manage credit notes and invoice corrections. |
| EP-10 | Document Management | Organize and access relevant project, contract and invoice documents. |
| EP-12B | Advanced Reports and Search | Provide advanced reporting and search capabilities. |

The basic information and operations required for invoicing remain part of the Must Have scope. This priority applies to the additional document-management and advanced reporting capabilities.

### 3.3 Could Have — Optional Features

These features may be considered if time and resources allow, without compromising the essential MVP.

| Epic | Feature | Description |
|---|---|---|
| EP-11 | Notifications and Reminders | Provide notifications and reminders for relevant events, subject to confirmation of the communication channel and requirements. |

---

## 4. MVP Functional Coverage

The MVP should support the following high-level workflow:

1. An authorized user logs into Facturo.
2. Customer and project information is created or retrieved.
3. Contract information and relevant financial details are recorded.
4. Work progress and situations are recorded when applicable.
5. Customer advances are registered and tracked.
6. An invoice is prepared using the relevant project, contract and work-progress information.
7. Applicable advance deductions are calculated according to the rule confirmed by BK FIRE.
8. The invoice is submitted for review and validation.
9. The authorized person validates or rejects it.
10. A validated invoice can be generated as a printable PDF.
11. Payments received outside the platform are recorded.
12. The remaining balance can be monitored through the platform.

This workflow is a proposed functional sequence. The exact approval stages, responsible roles and transitions must be validated by BK FIRE.

---

## 5. Business Rules and Implementation Dependencies

Some functionalities have Must Have priority but depend on business decisions that have not yet been fully confirmed.

| Epic | Essential Requirement | Pending BK FIRE Confirmation |
|---|---|---|
| EP-05 — Advance Management | Record and track customer advances. | Advance categories, applicable conditions and financial treatment. |
| EP-06 — Invoice Preparation and Generation | Prepare progressive and final invoices, including applicable advance deductions. | Advance recovery formula, invoice numbering, taxes, stamp duty, retention and required legal information. |
| EP-07 — Invoice Validation Workflow | Support invoice review and validation. | Approval roles, approval stages, rejection rules and authorization conditions. |

**Priority does not mean that unconfirmed rules can be invented.**

The development team may prepare the necessary structures and implement confirmed requirements. However, any functionality depending on an unresolved critical business rule must remain blocked or pending validation until BK FIRE provides the required decision.

The Product Owner must document the clarification and update the relevant requirements, business rules, acceptance criteria and backlog items.

---

## 6. Out of Scope for the MVP

The following features are excluded from the proposed initial MVP:

- Online payment processing.
- A customer-facing portal.
- AI-based functionality or predictive analytics.
- Automated delivery or logistics tracking.
- Advanced mobile application capabilities.
- Complex external integrations, unless specifically approved.
- Integration with or replacement of the existing Fatora software before its relationship with Facturo is clarified.

These exclusions may be reconsidered through the product backlog and formal change-management process.

---

## 7. MVP Principles

The MVP must follow these principles:

1. **Business alignment:** Functionalities must reflect BK FIRE's actual working processes.
2. **Role-based access:** Different categories of users must have access according to their responsibilities and authorized permissions.
3. **Financial correctness:** Financial calculations must follow rules confirmed by BK FIRE.
4. **Advance deduction:** Automatic deduction of advances must follow the calculation rule confirmed by BK FIRE.
5. **Traceability:** Sensitive operations must be traceable.
6. **Progressive delivery:** Essential functionalities must be delivered before optional enhancements.
7. **No invented business rules:** Unconfirmed rules must be documented and clarified before dependent functionality is accepted.
8. **Usability:** The MVP must provide an integrated and usable workflow for its intended internal users.

---

## 8. Dependencies and Open Decisions

The following decisions may affect implementation and final MVP acceptance:

- Exact user categories and their permissions.
- Whether users can hold multiple roles.
- Invoice preparation, approval and issuance responsibilities.
- Advance recovery and deduction calculations.
- Work situation validation procedures.
- Invoice numbering and cancellation rules.
- VAT, stamp duty, retention and other applicable financial rules.
- Required invoice content and legal mentions.
- The relationship between Facturo and the existing Fatora software.
- Document storage, hosting and backup requirements.
- Notification requirements and communication channels.

These decisions must be recorded and tracked in the relevant project documents, particularly `BUSINESS_RULES.md`, `PERMISSION_MATRIX.md`, and the open-decision sections in `REQUIREMENTS_TRACEABILITY.md` (§5) / `REQUIREMENTS.md` (§6.2). (`OUTSTANDING_DECISIONS.md` may be created later as a dedicated consolidated register; no such file exists yet in `facturo-project/docs/`.)

---

## 9. Validation and Change Management

This MVP scope is currently **Proposed — Pending BK FIRE Validation**.

| Validation Field | Status |
|---|---|
| MVP scope reviewed by BK FIRE | Pending |
| Must Have priorities approved | Pending |
| Should Have priorities approved | Pending |
| Could Have priorities approved | Pending |
| Business-rule dependencies clarified | Pending |
| Final validation date | To be completed |

**Formal validation record:**

- Validated by BK FIRE: To be completed.
- Validation date: To be completed.
- Comments or conditions: To be completed.

Any change to the MVP scope must be evaluated by the Product Owner, documented and reflected in the relevant backlog and project documents. Changes affecting business processes or financial rules require BK FIRE confirmation.

---

## 10. Related Documents

| Document | Purpose |
|---|---|
| `PRODUCT_VISION.md` | Defines the product vision and objectives. |
| `PROJECT_SCOPE.md` | Defines the overall project boundaries. |
| `REQUIREMENTS.md` | Documents functional and non-functional requirements. |
| `USER_STORIES.md` | Describes user needs and expected capabilities. |
| `ACCEPTANCE_CRITERIA.md` | Defines conditions for verifying user stories. |
| `PRIORITIZATION.md` | Defines backlog priorities using MoSCoW. |
| `BUSINESS_RULES.md` | Documents business rules and pending clarifications. |
| `PERMISSION_MATRIX.md` | Documents proposed roles and permissions. |
| `REQUIREMENTS_TRACEABILITY.md` | Links requirements to implementation and verification. |
| `PRODUCT_ACCEPTANCE.md` | Defines the Product Owner's acceptance process. |
| `DEFINITION_OF_DONE.md` | Defines the Development Team's completion criteria. |

---

**End of Document**
