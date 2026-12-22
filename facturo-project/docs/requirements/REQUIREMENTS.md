# Facturo — Validated Requirements Specification

**Product:** Facturo  
**Organization:** BK FIRE  
**Document status:** Validated by BK FIRE  
**Baseline version:** 1.0  
**Validation date:** Not recorded in this document  
**Validated by:** Supervisor at BK FIRE — name to be recorded  
**Source:** *Facturo / Document de projet — Exigences et fonctionnalités* (the version submitted to BK FIRE and subsequently validated)

> **Baseline note:** This specification consolidates the requirements contained in the document validated by BK FIRE. It does not add new business rules or technical decisions. Where the source document leaves a rule or implementation detail open, that point is explicitly marked as requiring clarification rather than being invented.

---

## 1. Product overview

Facturo is an internal platform for BK FIRE to manage invoicing, projects and financial monitoring.

BK FIRE carries out manufacturing projects, installation projects and projects combining both. Invoicing depends on the signed contract, work progress, advances received and customer payments.

The priority business need identified is progressive invoicing based on work progress statements (*attachements*) and the recovery/deduction of advances.

Facturo is intended for authorized internal users. Business customers are recorded in the platform but are not provided with login accounts in the approved scope. The platform does not process online payments and does not include a customer portal.

The relationship between the existing Fatora software and Facturo has not yet been specified.

## 2. Functional requirements

### FR-01 — Dashboard and financial overview

The system shall:
- Present a summary of invoiced amounts, collected amounts, unpaid amounts, outstanding balances and advances still to be recovered.
- Display financial trends, project indicators, deadlines and invoices awaiting approval.
- Provide direct access to relevant customer files, projects, operations and alerts from dashboard views.

### FR-02 — Customer records

The system shall:
- Allow authorized employees to create and update business customer records, including company details, contact information and contact persons.
- Maintain a customer history bringing together associated projects, contracts, invoices, payments and documents.
- Provide search and filtering facilities and allow authorized users to consult each customer's financial position.

### FR-03 — Projects, contracts and progress

The system shall:
- Manage manufacturing, installation and mixed projects.
- Associate each project with a customer and a contract.
- Record contract value, dates, milestones, progress status and associated documents.
- Present, for each project, a summary of work statements, advances, invoices, amounts received and outstanding balance.
- Support monitoring of contractual deadlines.
- Restrict project information access for site managers according to their authorization.

### FR-04 — Advances and recovery

The system shall:
- Record advances actually received and associate each advance with the relevant contract and project.
- Track the initial advance, each recovery/deduction and the remaining available balance.
- Calculate and deduct advance recoveries according to the rule defined for the relevant contract.
- Prevent the recovered amount from exceeding the available advance balance.

### FR-05 — Work statements and progressive invoicing

The system shall:
- Record work statements (*attachements / situations de travaux*) and the amounts associated with each stage.
- Allow progressive invoices to be prepared from work actually completed.
- Check amounts already invoiced to prevent the same work from being invoiced twice.
- Calculate advance deductions and the net amount due according to the applicable contractual rule.
- Support preparation of the final invoice.

### FR-06 — Invoice creation and generation

The system shall:
- Support standard, partial/progressive and final invoices.
- Support invoice lines, quantities, prices, applicable taxes, exemptions and payment terms.
- Calculate invoice totals automatically.
- Preserve drafts and working versions.
- Support invoice numbering and configurable invoice templates.
- Generate printable PDF invoices ready for BK FIRE's usual signature and company stamp procedure.

### FR-07 — Invoice validation and approval workflow

The system shall:
- Allow an invoice preparer to submit an invoice to an authorized approver.
- Allow the authorized approver to approve or reject the invoice.
- Require a reason when an invoice is rejected.
- Allow the preparer to correct a rejected invoice and submit it again.
- Keep a history of approval decisions.
- Notify the relevant users about workflow events.

### FR-08 — Payment recording and outstanding balances

The system shall:
- Allow authorized employees to record payments received by BK FIRE outside the Facturo platform.
- Not perform or transfer customer payments.
- Track invoices as paid, partially paid, unpaid or overdue.
- Maintain payment history.
- Calculate outstanding balances by invoice, project and customer.
- Support analysis of overdue amounts by age.

### FR-09 — Credit notes and corrections

The system shall:
- Support creation of credit notes linked to their original invoices.
- Record the reason, amounts and financial consequences of each credit note.
- Preserve the history of corrections.
- Control changes to invoices that have already been issued.

### FR-10 — Documents and archiving

The system shall:
- Organize quotations, contracts, work statements, supporting documents and signed documents by customer and project.
- Allow authorized users to consult and download documents securely.
- Preserve relevant document versions.

### FR-11 — Notifications and reminders

The system shall:
- Provide a notification centre.
- Provide alerts related to approvals, rejections and deadlines.
- Support automatic reminders for invoices and payments.
- Allow notification recipients and delivery channels to be defined.

### FR-12 — Reports and analysis

The system shall:
- Provide financial reports filterable by period, customer, project and invoice.
- Support monitoring of revenue, collected amounts, unpaid amounts, recovered advances and outstanding balances.
- Allow authorized information to be exported in PDF and Excel formats.

### FR-13 — Search and navigation

The system shall:
- Provide global search across customers, projects, contracts, invoices and payments.
- Provide lists with filters, sorting, detail access and status indicators.

### FR-14 — User accounts, permissions and settings

The system shall:
- Support employee accounts.
- Apply distinct permissions for preparing, approving and consulting information.
- Support administration of user accounts and permissions.
- Support platform configuration.
- Control access to sensitive data.
- Provide site managers with read-only access to the project information and documents they are authorized to consult.

### FR-15 — History and security

The system shall:
- Maintain traceability of financial operations, approvals, modifications and corrections.
- Record the user and date associated with traceable operations.
- Provide authentication and data protection.
- Support backups.
- Include controls intended to prevent inconsistent data entry.

---

## 3. User roles identified in the validated proposal

The following roles and responsibilities are included in the validated proposal. The exact employee-to-role assignment and detailed permission matrix may be specified with BK FIRE during detailed design.

| Role | Responsibilities described in the proposal |
|---|---|
| BK FIRE Manager / Responsible Person | Global overview of activity, supervision of files and access to functions assigned to this responsibility. |
| Invoice Preparer | Create customer/project files, enter work statements, prepare invoices and correct rejected items. |
| Approver / Validation Manager | Check information and approve or reject invoices before issuance. |
| Site Manager | Consult authorized projects and documents without modifying financial data. |
| Application Administrator | Manage accounts, permissions and platform settings according to responsibilities defined by BK FIRE. |

The platform is for authorized internal users. Customers are represented as business records and do not have customer login accounts in the approved scope.

---

## 4. Main business workflow

The validated proposal describes the following end-to-end workflow:

1. **Secure access:** The BK FIRE manager or designated responsible person signs in and consults the overview and items awaiting approval. User-access administration is available only if that person has the corresponding permission.
2. **Customer and project setup:** An authorized employee creates the customer record, creates a manufacturing, installation or mixed project, and associates it with the relevant contract.
3. **Contract and advance recording:** The preparer records the contract value, invoicing conditions and deadlines. When BK FIRE receives an advance through its usual payment method, an employee records it in Facturo. The payment itself does not take place in Facturo.
4. **Work progress:** Authorized staff record progress and supporting work-statement documents. The preparer can consult previously invoiced amounts to avoid duplicate invoicing.
5. **Progressive invoice preparation:** The preparer selects a work statement, checks its lines and uses the system's calculations for amounts, applicable taxes and advance recovery according to the contractual rule.
6. **Review and approval:** The preparer submits the invoice. The authorized approver checks it and approves or rejects it with a reason. A rejected invoice can be corrected and resubmitted.
7. **Invoice generation and delivery:** After approval, Facturo generates a PDF. BK FIRE can print, sign and stamp it according to its usual procedure and send it to the customer through the channel selected by the company.
8. **Payment recording:** When the customer pays outside Facturo, an employee records the amount received. The system updates the outstanding balance.
9. **Project close-out:** The process continues through subsequent work statements and the final invoice. The responsible person can consult the contract history, recovered advances, invoices, payments and final balance. Reports may be exported for internal monitoring.

---

## 5. Non-functional and cross-cutting requirements

The validated proposal identifies the following quality and operational requirements. Quantitative targets have not been specified in the source document.

- **Access control:** Access must be limited according to user responsibilities, with distinct permissions for preparation, approval and consultation.
- **Sensitive-data protection:** Access to sensitive information must be controlled.
- **Authentication:** The platform must provide user authentication.
- **Traceability:** Financial operations, approvals, modifications and corrections must be traceable, including the user and date.
- **Data integrity:** The platform must include controls to prevent inconsistent data entry.
- **Backup:** The platform must support data backup.
- **Secure document access:** Documents must be available for secure consultation and download by authorized users.
- **Export:** Authorized financial information must be exportable in PDF and Excel formats.
- **Printable output:** Invoices must be generated as printable PDFs for BK FIRE's signature and stamp process.

Performance thresholds, availability targets, backup frequency, retention duration and detailed security standards are not specified in the validated source and must not be assumed.

---

## 6. Scope boundaries

### Included in the validated proposal

- Internal employee access.
- Customer records and customer history.
- Projects, contracts and work-progress tracking.
- Advances and advance recovery.
- Work statements and progressive invoicing.
- Standard, partial/progressive and final invoices.
- Invoice preparation, approval, rejection and resubmission.
- Printable PDF invoice generation.
- External payment recording and balance monitoring.
- Credit notes and correction history.
- Document organization and archiving.
- Notifications, reminders, reports, exports and search.
- User accounts, permissions, traceability, authentication, data protection and backups.

### Explicitly excluded from the current proposal

- Online payment processing.
- Customer portal or customer login accounts.
- Artificial-intelligence-based functionality.

### Not yet specified

- Whether Facturo will replace Fatora, coexist with it or exchange data with it.
- Exact tax rates, tax calculation details and exemptions.
- Stamp-duty rules and calculation.
- Retention/guarantee deduction rules, if applicable.
- Exact advance-recovery formula for each contract.
- Official invoice numbering rules and required legal invoice/credit-note wording.
- Detailed notification channels and recipients.
- Hosting and deployment environment.
- Backup frequency and retention policy.
- Detailed role-permission matrix and assignment of actual BK FIRE employees.

These are clarification items, not permission to invent defaults. They should be recorded as decisions and resolved with the appropriate BK FIRE representative before implementing dependent behaviour.

---

## 7. Illustrative examples — not business rules

The source proposal contains examples to explain the intended workflow:

- A work statement of 3,000,000 DZD with an illustrative 50% advance recovery produces a 1,500,000 DZD deduction before any applicable fiscal adjustments.
- For an amount due of 1,500,000 DZD, recording a payment of 1,000,000 DZD leaves an outstanding balance of 500,000 DZD.

These figures are explanatory examples only. They do not establish a general recovery percentage, tax rule or payment policy.

---

## 8. Validation and change control

This document represents the requirements baseline consolidated from the proposal reported as validated by BK FIRE.

Any later change to a requirement must be:
1. Recorded with its source and date.
2. Assessed for impact on scope, workflow, data, security and implementation.
3. Reviewed with the relevant BK FIRE representative when it changes a business rule or company-approved behaviour.
4. Reflected in this specification and the related backlog items.
5. Given a new document version when the approved baseline changes.

### Validation record

| Field | Record |
|---|---|
| Validation status | Validated by the supervisor at BK FIRE (as reported by the Product Owner) |
| Validated document | Facturo / Document de projet — Exigences et fonctionnalités |
| Baseline version | 1.0 |
| Validation date | To be completed from the actual approval record |
| Validated by | Supervisor at BK FIRE (name to be recorded) |
| Evidence location | Link or reference to the email/message/meeting record to be added |

---

## 9. Source reference

Primary source: *Facturo / Document de projet — Exigences et fonctionnalités*, five-page document submitted to BK FIRE and reported as validated by the Product Owner.

This specification is a structured transcription and organization of that source. If any wording here conflicts with the company's validated source document, the validated source document takes precedence until the discrepancy is resolved and documented.
