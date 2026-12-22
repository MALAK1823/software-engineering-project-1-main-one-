# Facturo — Requirements Traceability Matrix

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** Requirements Traceability Matrix  
**Version:** 1.0  
**Status:** Initial traceability baseline  
**Maintained by:** Product Owner  
**Last updated:** 22 December 2026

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

The requirement IDs below refer to the functional requirement groups in `REQUIREMENTS.md`. Backlog, acceptance-criteria and test references are intentionally left as `TBD` until those artefacts exist and have been reviewed.

| Requirement ID | Requirement area | Expected product capability | Backlog item(s) | Acceptance criteria | Verification evidence | Status |
|---|---|---|---|---|---|---|
| FR-01 | Authentication and access | Users can securely sign in and access the application according to their assigned permissions. | TBD | TBD | TBD | To be refined |
| FR-02 | User and role management | Authorized administrators can manage user accounts and role assignments. | TBD | TBD | TBD | To be refined |
| FR-03 | Customer management | Authorized users can create, view and maintain customer records. | TBD | TBD | TBD | To be refined |
| FR-04 | Project and contract management | Users can create and consult projects and associate the relevant customer and contract information. | TBD | TBD | TBD | To be refined |
| FR-05 | Work progress and situations | Relevant users can record and consult project progress and work statements used in progressive invoicing. | TBD | TBD | TBD | To be refined |
| FR-06 | Advance management | Users can record advances associated with the relevant contract or project and follow their recovery. | TBD | TBD | TBD | To be refined |
| FR-07 | Invoice preparation | Authorized users can prepare invoices based on the applicable project, contract and work information. | TBD | TBD | TBD | To be refined |
| FR-08 | Progressive and final invoicing | The application supports progressive invoices and final invoicing in accordance with business rules confirmed by BK FIRE. | TBD | TBD | TBD | To be refined |
| FR-09 | Invoice validation workflow | Invoices can be submitted for review, approved or rejected, and corrected where necessary. | TBD | TBD | TBD | To be refined |
| FR-10 | Invoice document generation | Users can generate a printable invoice document for the company's required manual signature and stamp process. | TBD | TBD | TBD | To be refined |
| FR-11 | Payment tracking | Authorized users can record payments received outside the platform and consult paid and outstanding amounts. | TBD | TBD | TBD | To be refined |
| FR-12 | Credit notes and corrections | Authorized users can manage invoice corrections and credit-note-related operations according to confirmed rules. | TBD | TBD | TBD | To be refined |
| FR-13 | Document management | Users can store, access and consult documents associated with customers, projects and invoices, subject to permissions. | TBD | TBD | TBD | To be refined |
| FR-14 | Notifications and reminders | The application can notify relevant users about defined workflow events and reminders, once channels and rules are confirmed. | TBD | TBD | TBD | To be refined |
| FR-15 | Dashboard, reports and search | Authorized users can consult relevant monitoring information, reports, exports and search results. | TBD | TBD | TBD | To be refined |

## 4. Cross-cutting requirements

| Requirement area | Traceability target | Backlog item(s) | Acceptance criteria / tests | Status |
|---|---|---|---|---|
| Role-based access control | Each role can perform only the actions authorized for it. | TBD | TBD | To be refined |
| Data confidentiality | Business and financial information is accessible only to authorized users. | TBD | TBD | To be refined |
| Authentication and session security | Access is protected by the authentication approach selected for the application. | TBD | TBD | To be refined |
| Auditability | Relevant actions and workflow changes can be traced where required. | TBD | TBD | To be refined |
| Data integrity | Financial and project records remain consistent when created or updated. | TBD | TBD | To be refined |
| Backup and recovery | Backup and recovery arrangements are defined and implemented. | TBD | TBD | To be refined |
| Document security | Stored business documents are protected against unauthorized access. | TBD | TBD | To be refined |
| Usability and navigation | Users can find and use the functions relevant to their responsibilities. | TBD | TBD | To be refined |
| Printable output and exports | Required invoice documents and reports can be produced in the agreed formats. | TBD | TBD | To be refined |

## 5. Business decisions requiring traceability

The following topics must be linked to a documented decision or confirmed business rule before the affected functionality can be considered fully specified. Do not treat illustrative examples as approved rules.

| Topic | Required clarification or decision | Decision record | Related requirements | Status |
|---|---|---|---|---|
| User permissions | Exact permissions for each BK FIRE user type and role. | TBD | FR-01, FR-02 and cross-cutting access control | Open |
| Invoice numbering | Approved numbering format, uniqueness and migration/starting-point rules. | TBD | FR-07 to FR-10 | Open |
| Tax and stamp details | Applicable tax rates, stamp duty and required legal invoice information. | TBD | FR-07 to FR-10 | Open |
| Advance recovery | Exact calculation and recovery rules for advances. | TBD | FR-06, FR-08 | Open |
| Retention / guarantee | Whether retention or guarantee deductions apply and how they are calculated and released. | TBD | FR-07, FR-08, FR-11 | Open |
| Invoice approval | Required approval stages, authorized approvers and rejection/correction rules. | TBD | FR-09 | Open |
| Fatora relationship | Whether Facturo replaces, coexists with, imports from or exports to the existing Fatora software. | TBD | Relevant invoicing and data requirements | Open |
| Notifications | Events, recipients, channels and reminder rules. | TBD | FR-14 | Open |
| Hosting and backup | Deployment environment, backup frequency, retention and recovery expectations. | TBD | Cross-cutting security and availability | Open |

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
- record the change and its reason in `DECISION_LOG.md` or the appropriate change record;
- identify affected requirements, backlog items, acceptance criteria, tests and documentation;
- obtain BK FIRE confirmation when the change concerns a business rule or company decision;
- update this matrix after the change is agreed.

## 8. Limitations of this baseline

- This matrix establishes initial traceability from the requirement groups in `REQUIREMENTS.md`.
- `TBD` means the corresponding artefact or reference has not yet been established; it is not evidence of completion.
- Backlog IDs, acceptance-criteria IDs and test IDs must be added when those artefacts are created.
- Technical implementation reports do not by themselves constitute Product Owner acceptance.
- Business rules that have not been confirmed by BK FIRE must remain open.

---

**Related documents**
- `REQUIREMENTS.md`
- `REQUIREMENTS_VALIDATION_RECORD.md`
- `DECISION_LOG.md`
- `PRODUCT_BACKLOG.md`
