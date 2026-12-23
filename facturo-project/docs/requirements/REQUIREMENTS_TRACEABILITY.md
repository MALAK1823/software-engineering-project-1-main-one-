# Facturo — Requirements Traceability Matrix

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** Requirements Traceability Matrix  
**Version:** 1.1  
**Status:** Initial traceability baseline (FR mapping corrected)  
**Maintained by:** Product Owner  
**Last updated:** 23 December 2026

---

## 1. Purpose

This matrix connects the requirements documented for Facturo to the product work that will implement them and the evidence that will demonstrate they have been verified.

It helps the Product Owner:
- ensure that validated requirements are not forgotten;
- connect business needs to backlog items;
- identify requirements that have not yet been implemented or tested;
- assess the impact of proposed changes.

This is a living document. Update it as user stories, acceptance criteria, implementation tasks and tests are defined.

## 2. Status definitions

| Status | Meaning |
|---|---|
| To be refined | The requirement needs further clarification before implementation. |
| Planned | Related backlog work has been identified and prioritized. |
| In progress | Implementation has started. |
| Implemented | The development team reports that the functionality is implemented. |
| Verified | Evidence shows that the acceptance criteria have passed. |
| Accepted | The Product Owner has reviewed the result and accepted it. |
| Blocked | Work cannot proceed because a decision, dependency or clarification is missing. |

Do not mark a requirement as Verified or Accepted without corresponding evidence.

## 3. Functional requirements traceability

The requirement IDs below refer to the canonical FR-01 to FR-15 definitions in `REQUIREMENTS.md` (§2). FR meanings are preserved exactly as defined there. Backlog, acceptance-criteria and test references are intentionally left as `TBD` where those artefacts have not yet been formally linked.

| Requirement ID | Requirement area (canonical) | Primary user stories | Secondary/supporting user stories | Backlog item(s) | Acceptance criteria | Verification evidence | Status |
|---|---|---|---|---|---|---|---|
| FR-01 | Dashboard and financial overview | US-040, US-041 | US-032 | TBD | TBD | TBD | To be refined |
| FR-02 | Customer records | US-006, US-007, US-008, US-009 | — | TBD | TBD | TBD | To be refined |
| FR-03 | Projects, contracts and progress | US-010, US-011, US-012, US-013, US-014 | US-015, US-016, US-041 | TBD | TBD | TBD | To be refined |
| FR-04 | Advances and recovery | US-017, US-018, US-019 | US-022 | TBD | TBD | TBD | To be refined |
| FR-05 | Work statements and progressive invoicing | US-015, US-016, US-021, US-023 | US-014, US-020, US-022 | TBD | TBD | TBD | To be refined |
| FR-06 | Invoice creation and generation | US-020, US-021, US-022, US-023, US-024 | US-025 | TBD | Existing: US-020–US-025 AC cover invoice preparation/draft/progressive/final workflow and printable PDF generation (US-024). Cross-reference (FR-05 boundary): duplicate-invoicing prevention and final-invoice anti-duplication controls are also represented by US-021 and US-023, primarily associated with FR-05 (see FR-05 row). Proposed (pending BK FIRE validation): numbering AC structure linked to US-020/US-024 (and related US-025/US-029/US-034) in `ACCEPTANCE_CRITERIA.md`; BR-INV-03 refined with proposed design. **Configurable invoice templates:** explicitly present in FR-06 but not yet defined and not covered by a dedicated story/AC; clarification required before deciding MVP vs later release (see BR-INV-06 note, US-024 clarification). | TBD — evidence still required: BK FIRE-approved numbering convention, assignment-timing decision, cancellation/void rule, credit-note numbering/reference rule, Fatora continuity/start-point decision; redacted invoice/credit-note examples. Also required for templates: BK FIRE clarification of "configurable" meaning/scope, configurable elements, document-type differences, permissions/workflow, and whether a single standard template is sufficient. | Partially covered (not fully covered): invoice creation/PDF generation covered at story/AC level; numbering proposed but pending validation; configurable templates undefined and not covered by dedicated story/AC. |
| FR-07 | Invoice validation and approval workflow | US-025, US-026, US-027, US-028, US-029 | US-037, US-038 | TBD | TBD | TBD | To be refined |
| FR-08 | Payment recording and outstanding balances | US-030, US-031, US-032 | US-040, US-041 | TBD | TBD | TBD | To be refined |
| FR-09 | Credit notes and corrections | US-033, US-034 | — | TBD | TBD | TBD | To be refined |
| FR-10 | Documents and archiving | US-035, US-036 | — | TBD | TBD | TBD | To be refined |
| FR-11 | Notifications and reminders | US-037, US-038, US-039 | — | TBD | TBD | TBD | To be refined |
| FR-12 | Reports and analysis | US-042 | US-040 | TBD | TBD | TBD | To be refined |
| FR-13 | Search and navigation | US-043 | US-009 | TBD | TBD | TBD | To be refined |
| FR-14 | User accounts, permissions and settings | US-003, US-004, US-005, US-045 | US-001, US-002 | TBD | TBD | TBD | To be refined |
| FR-15 | History and security | US-001, US-002, US-044 | US-045 | TBD | TBD | TBD | To be refined |

**Mapping notes (documentation-only):**
- FR-03 covers project/contract information and progress status; FR-05 covers work statements (*attachements/situations*) and progressive/final invoicing. US-014/US-015/US-016 span these two requirements.
- FR-07 covers the approval workflow (submit/approve/reject/reason/resubmit/history). FR-11 covers notification/reminder channels and events; workflow notifications in FR-07 are therefore cross-referenced to FR-11.
- FR-14 covers accounts, permissions and settings. FR-15 covers authentication, data protection, traceability (user/date), backups and inconsistent-data controls.
- US-044 priority resolved (Correction 2): US-044 action-history consultation UI = Should; system-level audit-traceability recording remains mandatory for MVP (Must) and US-045 permission enforcement = Must (see `USER_STORIES.md`, `PRIORITIZATION.md`, `MVP_SCOPE.md`).

## 4. Cross-cutting requirements

Cross-cutting requirements below are aligned with `REQUIREMENTS.md` §5 (Non-functional and cross-cutting requirements).

| Requirement area (REQ §5) | Traceability target | Related canonical FR(s) | Backlog item(s) | Acceptance criteria / tests | Status |
|---|---|---|---|---|---|
| Access control | Access limited according to user responsibilities, with distinct permissions for preparation, approval and consultation. | FR-14; supporting FR-03, FR-07, FR-15 | TBD | TBD | To be refined |
| Sensitive-data protection | Access to sensitive information is controlled. | FR-14, FR-15; supporting FR-10 | TBD | TBD | To be refined |
| Authentication | The platform provides user authentication. | FR-15; supporting FR-14 | TBD | TBD | To be refined |
| Traceability | Financial operations, approvals, modifications and corrections are traceable, including user and date. | FR-15; supporting FR-07, FR-08, FR-09 | TBD | TBD | To be refined |
| Data integrity | Controls prevent inconsistent data entry. | FR-15; supporting FR-04, FR-05, FR-06, FR-08, FR-09 | TBD | TBD | To be refined |
| Backup | The platform supports data backup. | FR-15 | TBD | TBD | To be refined |
| Secure document access | Documents available for secure consultation/download by authorized users. | FR-10; supporting FR-14, FR-15 | TBD | TBD | To be refined |
| Export | Authorized financial information exportable in PDF and Excel formats. | FR-12; supporting FR-06 | TBD | TBD | To be refined |
| Printable output | Invoices generated as printable PDFs for BK FIRE signature/stamp process. | FR-06 | TBD | TBD | To be refined |

## 5. Business decisions requiring traceability

The following topics must be linked to a documented decision or confirmed business rule before the affected functionality can be considered fully specified. Do not treat illustrative examples as approved rules.

| Topic | Required clarification or decision | Decision record | Related canonical requirements | Status |
|---|---|---|---|---|
| User permissions | Exact permissions for each BK FIRE user type and role. | TBD | FR-14, FR-15; supporting FR-01, FR-02, FR-03, FR-07, FR-08, FR-10, FR-12 | Open |
| Invoice numbering | Approved numbering format, uniqueness scope, assignment timing, cancellation/void handling, credit-note numbering/reference, and Fatora migration/starting-point rules. Proposed design documented in BR-INV-03 / proposed AC structure in AC (both pending BK FIRE validation). | TBD | FR-06 | Open — pending BK FIRE validation (proposed design documented; no rule confirmed) |
| Tax and stamp details | Applicable tax rates, stamp duty and required legal invoice information. | TBD | FR-06; supporting FR-05, FR-08, FR-12 | Open |
| Advance recovery | Exact calculation and recovery rules for advances. | TBD | FR-04, FR-05; supporting FR-06 | Open |
| Retention / guarantee | Whether retention or guarantee deductions apply and how they are calculated and released. | TBD | FR-05, FR-06, FR-08 | Open |
| Invoice approval | Required approval stages, authorized approvers and rejection/correction rules. | TBD | FR-07; supporting FR-14, FR-15 | Open |
| Fatora relationship | Whether Facturo replaces, coexists with, imports from or exports to the existing Fatora software. | TBD | FR-02, FR-03, FR-06, FR-08 (data/process impact to be confirmed) | Open |
| Notifications | Events, recipients, channels and reminder rules. | TBD | FR-11; supporting FR-07, FR-08 | Open |
| Hosting and backup | Deployment environment, backup frequency, retention and recovery expectations. | TBD | FR-15; cross-cutting security/availability | Open |

## 6. Traceability workflow

For each requirement:

1. Confirm its wording and source in `REQUIREMENTS.md`.
2. Create one or more Product Backlog items that address it.
3. Link each backlog item to measurable acceptance criteria.
4. Link acceptance criteria to test cases or other verification evidence.
5. Track implementation status with the development team.
6. Review the result against the acceptance criteria.
7. Record the Product Owner's acceptance decision and supporting evidence.
8. Update this matrix whenever scope or requirements change.

A requirement may map to multiple backlog items, and one backlog item may contribute to multiple requirements. Record all relevant IDs rather than forcing a one-to-one relationship.

## 7. Change control

When a requirement changes:
- record the change and its reason in a decision record (`DECISION_LOG.md`, to be created) or the appropriate existing change record;
- identify affected requirements, backlog items, acceptance criteria, tests and documentation;
- obtain BK FIRE confirmation when the change concerns a business rule or company decision;
- update this matrix after the change is agreed.

## 8. Limitations of this baseline

- This matrix establishes traceability from the canonical FR-01 to FR-15 requirement groups in `REQUIREMENTS.md`.
- `TBD` means the corresponding artefact or reference has not yet been established; it is not evidence of completion.
- Backlog IDs, acceptance-criteria IDs and test IDs must be added when those artefacts are created.
- Technical implementation reports do not by themselves constitute Product Owner acceptance.
- Business rules that have not been confirmed by BK FIRE must remain open.

---

**Related documents**
- `REQUIREMENTS.md`
- `REQUIREMENTS_VALIDATION_RECORD.md`
- `DECISION_LOG.md` (decision record; to be created)
- `PRODUCT_BACKLOG.md` (canonical backlog baseline currently maintained in `../backlog/USER_STORIES.md` and `../backlog/PRIORITIZATION.md`; dedicated backlog file to be created if needed)
