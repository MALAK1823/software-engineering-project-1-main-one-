# Facturo — Business Rules

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** Business Rules  
**Version:** 1.0  
**Status:** Initial business rules baseline — pending detailed clarification  
**Owner:** Product Owner  
**Related documents:** `REQUIREMENTS.md`, `USER_STORIES.md`, `ACCEPTANCE_CRITERIA.md`, `REQUIREMENTS_TRACEABILITY.md`

---

## 1. Purpose

This document centralizes the business rules governing Facturo's main operations, particularly project management, progressive invoicing, advance recovery, invoice validation and payment tracking.

Business rules define how the organization operates and how the platform must behave to support those operations.

The rules documented here distinguish between:

- **Confirmed:** Explicitly validated by BK FIRE.
- **To be confirmed:** Requires additional information or an explicit business decision.
- **Proposed:** A suggested approach that has not yet been approved.

No financial calculation or operational restriction should be implemented as an official BK FIRE rule without the appropriate confirmation.

## 2. Business Context

BK FIRE carries out manufacturing, installation and mixed projects.

Its invoicing activities may depend on:
- Customer and project information.
- Contractual conditions.
- Work progress and work statements (*attachements de travaux*).
- Advances received.
- Progressive invoices.
- Customer payments.
- Final invoicing and project closure.

Facturo aims to centralize this information and support the company's internal invoicing and financial monitoring processes.

## 3. Customer Management Rules

### BR-CUS-01 — Customer identification

Each project must be associated with the relevant customer.

**Status:** To be confirmed.

### BR-CUS-02 — Customer information consistency

Customer information used in invoices must be consistent with the corresponding customer record.

**Status:** Proposed.

### BR-CUS-03 — Customer record modification

Changes to customer information must be restricted to authorized users.

**Status:** Proposed — exact permissions to be confirmed.

## 4. Project and Contract Rules

### BR-PRJ-01 — Project association

A project must be associated with its relevant customer.

**Status:** To be confirmed.

### BR-PRJ-02 — Contract information

Contract information must be available when preparing invoices that depend on contractual conditions.

**Status:** Confirmed at the general requirement level; detailed mandatory fields to be confirmed.

### BR-PRJ-03 — Project financial traceability

Financial records, including invoices, advances and payments, must be associated with the relevant project whenever applicable.

**Status:** Proposed.

## 5. Work Progress and Progressive Invoicing Rules

### BR-WRK-01 — Work progress documentation

Work progress must be documented through the relevant project information and supporting work statements.

**Status:** Confirmed at the general requirement level.

### BR-WRK-02 — Progressive invoice basis

Progressive invoices must be prepared using the relevant work-progress information and supporting documentation.

**Status:** Confirmed at the general requirement level.

### BR-WRK-03 — Work statement validation

The required validation process for work statements before they can be used for invoicing must be clarified.

**Status:** To be confirmed.

### BR-WRK-04 — Invoiced progress calculation

The exact method for calculating the amount eligible for progressive invoicing must follow BK FIRE's contractual and operational rules.

**Status:** To be confirmed.

## 6. Advance Management Rules

### BR-ADV-01 — Advance recording

Advances must be recorded and associated with the relevant project or contract.

**Status:** Confirmed at the general requirement level.

### BR-ADV-02 — Advance tracking

Facturo must allow authorized users to consult recorded advances and follow their recovery.

**Status:** Confirmed at the general requirement level.

### BR-ADV-03 — Advance recovery calculation

The formula, rate, timing and conditions for recovering an advance must be defined by BK FIRE.

**Status:** To be confirmed.

### BR-ADV-04 — Remaining advance balance

The remaining amount of an advance must be traceable based on recorded advances and confirmed recovery operations.

**Status:** Proposed.

## 7. Invoice Management Rules

### BR-INV-01 — Invoice types

Facturo must support the invoice types required by BK FIRE, including standard, progressive and final invoices.

**Status:** Confirmed at the general requirement level.

### BR-INV-02 — Invoice information

Invoices must contain the customer, project and financial information required by the applicable business and legal rules.

**Status:** Confirmed at the general requirement level; exact fields to be confirmed.

### BR-INV-03 — Invoice numbering

**Confirmed high-level requirement (BK FIRE validated at requirement level):**
- Invoice numbering must follow a unique and approved numbering convention.

**Status:** Partially defined — high-level requirement confirmed; detailed numbering rules pending BK FIRE validation.

#### Proposed design (Proposed — pending BK FIRE validation)

The following structure is proposed to guide future clarification and acceptance-criteria preparation. It does **not** represent BK FIRE approval and does **not** define final business rules.

1. **Number uniqueness (Proposed — pending BK FIRE validation)**
   - Confirmed high-level requirement (above): invoice numbering follows a unique and approved numbering convention.
   - Proposed system behavior (pending BK FIRE validation): each issued/official invoice number should be unique within the numbering scope approved by BK FIRE; the system should prevent duplicate assignment of the same official invoice number within that approved scope.
   - Uniqueness scope (global, yearly, by invoice type, by series, or other) is TBD — pending BK FIRE validation; no global uniqueness or specific scope is assumed.

2. **Configurable numbering format (Proposed — pending BK FIRE validation)**
   - The numbering convention/format must be configurable to match the convention approved by BK FIRE.
   - Format components (prefix/suffix, year/date, sequence digits, type/series code, separators) are TBD — pending BK FIRE validation.
   - No numbering format is assumed or implemented by this document.

3. **Configurable sequence scope (Proposed — pending BK FIRE validation)**
   - Sequence scope and reset behavior must be configurable/definable according to BK FIRE's approved rule.
   - Sequence scope (global/annual/per type/per series/other), reset timing, and starting point are TBD — pending BK FIRE validation.

4. **Number assignment timing (Proposed — pending BK FIRE validation)**
   - The business event that assigns the official invoice number must be defined by BK FIRE (e.g., draft creation, submission, approval, issuance/PDF generation, or another event — **no option assumed**).
   - Until that rule is confirmed, acceptance criteria may only require traceable handling of number assignment as a pending decision.
   - Whether drafts may exist without an official number is TBD — pending BK FIRE validation.

5. **Cancellation and void handling (Proposed — pending BK FIRE validation)**
   - Handling of rejected, cancelled, or voided invoices must preserve audit traceability and follow the BK FIRE-approved rule.
   - Whether a number is retained, marked void/cancelled, or may ever be reused is TBD — pending BK FIRE validation (no reuse policy assumed).
   - The distinction between internal rejection before official issuance and cancellation/void after issuance is TBD — pending BK FIRE validation.

6. **Credit-note numbering and references (Proposed — pending BK FIRE validation)**
   - Interview evidence (reported, not a formally approved detailed rule): BK FIRE indicated that corrections/cancellations are handled via a credit note (*facture d'avoir*) and that a new invoice can then be prepared if needed.
   - Proposed system behavior (pending BK FIRE validation): credit notes may have an identifiable numbering/reference treatment approved by BK FIRE; where applicable, a credit note may carry a traceable reference/link to the original invoice.
   - Whether a reference/link is mandatory, and its exact fields/format, are TBD — pending BK FIRE validation.
   - Whether credit notes use a separate sequence or the same sequence as invoices is TBD — pending BK FIRE validation.

7. **Fatora migration/continuity (Proposed — pending BK FIRE validation)**
   - The relationship between Facturo numbering and existing Fatora numbering must follow the decision confirmed by BK FIRE (replace/coexist/import-export/other — see BR-EXT-01).
   - Continuation of existing sequences, starting number, and import/preservation of historical invoice numbers are TBD — pending BK FIRE validation.
   - No migration or continuity behavior is assumed.

**Evidence/decision dependency:** Final acceptance of numbering behavior requires BK FIRE confirmation of the above TBD items and evidence (e.g., approved convention, redacted invoice/credit-note example, Fatora continuity decision).

### BR-INV-04 — Invoice calculations

Invoice calculations must follow the confirmed contractual and financial rules.

**Status:** To be confirmed.

### BR-INV-05 — Taxes and stamp duty

Applicable taxes, stamp duty and other mandatory financial information must be handled according to confirmed BK FIRE requirements and applicable regulations.

**Status:** To be confirmed.

### BR-INV-06 — Invoice document generation

An invoice document must be printable and suitable for the company's signature and stamp process.

**Status:** Confirmed at the general requirement level.

#### Clarification — Configurable invoice templates (FR-06) — Pending BK FIRE clarification

- **Confirmed/existing requirement:** printable invoice output suitable for BK FIRE's usual signature and stamp process is part of the existing requirement (FR-06, US-024, BR-INV-06).
- **Undefined:** the meaning and scope of "configurable invoice templates" (FR-06) remain undefined.
- **Pending BK FIRE clarification:** which elements (if any) must be configurable, whether progressive/final/credit-note documents require different templates, who is authorized to configure templates, and what configuration workflow is required.
- **Not an approved business rule:** a single standard template is a possible implementation option, not an approved business rule. Additional template-configurability behavior/acceptance criteria must be defined only after BK FIRE clarification.

### BR-INV-07 — Invoice corrections

Invoice corrections must follow a controlled process and preserve the relevant history.

**Status:** General need identified; exact procedure to be confirmed.

### BR-INV-08 — Credit notes

Credit notes must follow the company's approved process and applicable requirements.

**Status:** To be confirmed.

## 8. Invoice Validation Rules

### BR-VAL-01 — Invoice submission

Prepared invoices must follow the configured validation process before reaching the stage requiring approval.

**Status:** Confirmed at the general requirement level.

### BR-VAL-02 — Authorized approvers

Only users authorized by BK FIRE may approve or reject invoices.

**Status:** Confirmed at the general requirement level; exact roles to be confirmed.

### BR-VAL-03 — Rejection reason

An invoice rejection must be accompanied by a reason available to the relevant authorized users.

**Status:** Proposed.

### BR-VAL-04 — Invoice resubmission

The correction and resubmission process must preserve the previous validation history.

**Status:** Proposed — exact workflow to be confirmed.

## 9. Payment Tracking Rules

### BR-PAY-01 — External payment recording

Facturo must allow authorized users to record payments received outside the platform.

**Status:** Confirmed.

### BR-PAY-02 — Payment association

Each recorded payment must be associated with the relevant invoice.

**Status:** Proposed.

### BR-PAY-03 — Outstanding balance

Outstanding balances must be calculated using recorded invoice and payment information according to confirmed financial rules.

**Status:** General requirement confirmed; calculation details to be confirmed.

### BR-PAY-04 — Payment traceability

Recorded payment information must remain accessible to authorized users for financial monitoring.

**Status:** Proposed.

## 10. User Roles and Permissions

### BR-ACC-01 — Role-based access

Users must have access according to their assigned responsibilities and permissions.

**Status:** Confirmed at the general requirement level.

### BR-ACC-02 — Different access levels

Different categories of BK FIRE users must not automatically have identical access rights.

**Status:** Confirmed by the company owner; detailed role definitions and permissions to be confirmed.

### BR-ACC-03 — Sensitive information protection

Access to sensitive customer, project and financial information must be restricted to authorized users.

**Status:** Proposed.

### BR-ACC-04 — Permission changes

Changes to user roles and permissions must be performed by authorized personnel.

**Status:** Proposed — exact administration process to be confirmed.

## 11. Document Management Rules

### BR-DOC-01 — Document association

Supporting documents must be associated with the relevant customer, project or invoice where applicable.

**Status:** Proposed.

### BR-DOC-02 — Document access

Documents must only be accessible to users with the appropriate permissions.

**Status:** Proposed.

### BR-DOC-03 — Document traceability

The platform should preserve relevant information about stored documents and their association with business records.

**Status:** Proposed.

## 12. Dashboard and Financial Monitoring Rules

### BR-DASH-01 — Financial monitoring

The dashboard must display relevant financial information based on available project, invoice and payment data.

**Status:** Confirmed at the general requirement level.

### BR-DASH-02 — Data consistency

Financial indicators must be calculated from reliable records and must respect the confirmed financial rules.

**Status:** Proposed.

### BR-DASH-03 — Role-appropriate information

Dashboard information must reflect the user's access permissions.

**Status:** Proposed.

## 13. External Systems and Operational Constraints

### BR-EXT-01 — Fatora relationship

The relationship between the existing Fatora software and Facturo must be clarified.

Possible approaches include:
- Facturo replaces Fatora.
- Both systems coexist.
- Data is imported or exported between them.
- Another approach defined by BK FIRE.

**Status:** To be confirmed.

### BR-EXT-02 — Internal platform

Facturo is intended for internal company use.

**Status:** Confirmed.

### BR-EXT-03 — Online payments

Online payment processing is not part of the initial defined scope.

**Status:** Confirmed in the initial scope.

### BR-EXT-04 — Customer portal

A customer-facing portal is not part of the initial defined scope.

**Status:** Confirmed in the initial scope.

## 14. Illustrative Examples — Not Approved Business Rules

The initial requirements document contains examples illustrating invoice and payment situations.

These examples must not be interpreted as approved financial formulas or actual BK FIRE transactions.

Before implementation, BK FIRE must clarify:
- How progressive invoice amounts are calculated.
- How advances are recovered.
- Whether deductions or retention apply.
- How taxes and stamp duty are calculated.
- How partial payments affect outstanding balances.
- How final invoices are calculated.

## 15. Open Business Questions

The following questions require clarification with BK FIRE:

1. What information is mandatory when creating a customer?
2. What information is mandatory for a project and its contract?
3. How is work progress measured and validated?
4. How is the amount of a progressive invoice calculated?
5. How are advances recovered?
6. Are retention or guarantee deductions applied?
7. What are the applicable taxes and stamp duty rules?
8. What invoice numbering convention is used?
9. What are the exact invoice approval stages?
10. Who can modify or cancel an invoice?
11. How are partial payments recorded and reconciled?
12. How are credit notes and corrections handled?
13. What is the exact relationship between Facturo and Fatora?
14. What information can each category of user access?

## 16. Business Rule Change Management

When a business rule is clarified or changed:

1. Record the clarification or change in the decision log.
2. Identify the affected requirements and user stories.
3. Update the relevant acceptance criteria.
4. Update this document.
5. Update the requirements traceability matrix.
6. Communicate the change to the development team.
7. Obtain BK FIRE confirmation for changes to company business rules.

The Product Owner maintains the documentation and coordinates the clarification process. BK FIRE remains the authority for validating its business rules.

---

**Document status:** Initial business rules baseline. General business needs are documented, while unconfirmed calculations, procedures and permissions remain open for clarification.
