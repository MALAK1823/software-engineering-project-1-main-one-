# Facturo — BK FIRE Business Validation Questionnaire

## Document control

| Field | Value |
|---|---|
| Project | Facturo — BK FIRE |
| Document | BK FIRE Business Validation Questionnaire |
| Version | 0.2 |
| Status | Draft — for BK FIRE validation meeting/review |
| Prepared by | Product Owner (with documentation support) |
| Intended validator(s) | BK FIRE responsible person / designated business validators (to be confirmed) |
| Validation date | To be completed |
| Related documents | `REQUIREMENTS.md`, `REQUIREMENTS_TRACEABILITY.md`, `REQUIREMENTS_VALIDATION_RECORD.md`, `../backlog/USER_STORIES.md`, `../backlog/ACCEPTANCE_CRITERIA.md`, `../backlog/PRIORITIZATION.md`, `../business-rules/BUSINESS_RULES.md`, `../business-rules/PERMISSION_MATRIX.md`, `../release/MVP_SCOPE.md`, `Client_Interview_QA (2).pdf` |

## Purpose

This questionnaire is used to **validate BK FIRE business decisions** required to finalize the Facturo product baseline. It is **not** a technical specification and does **not** impose proposed technical solutions.

Its objectives are to:
- confirm business rules that are currently only documented at high level;
- resolve open decisions blocking acceptance criteria, MVP acceptance, and implementation planning;
- separate **confirmed business facts** from **assumptions/proposals**;
- capture BK FIRE answers, decision status, responsible validator, and validation date.

## How to use this document

1. Review each topic with the appropriate BK FIRE representative(s).
2. For each question, record the company answer in the "BK FIRE answer / decision" column.
3. Set **Decision status** to one of: `Pending` / `Confirmed` / `Rejected` / `Needs clarification`.
4. Add the **Responsible validator** (name/role) and **Validation date** when a decision is made.
5. If evidence is provided (sample invoice, policy, screenshot, written confirmation), record it in "Evidence to attach / reference".
6. Do **not** mark any item `Confirmed` without BK FIRE evidence or explicit validation.
7. After validation, the Product Owner updates the canonical documentation (`BUSINESS_RULES.md`, traceability, acceptance criteria, MVP/scope notes) through change control.

## Decision status legend

| Status | Meaning |
|---|---|
| Pending | Not yet reviewed/decided by BK FIRE. |
| Confirmed | Explicitly confirmed by BK FIRE with evidence/reference. |
| Rejected | Proposed option/rule rejected by BK FIRE. |
| Needs clarification | Discussed but answer is incomplete or ambiguous; follow-up required. |

## PO facilitation note (meeting priorities)

- **P1 (MVP-blocking / acceptance-blocking):** 1.1-1.8c, 2.1-2.9, 3.0-3.4, 4.1-4.9, 5.1-5.8, 6.1-6.8, 7.1-7.6, 8.1, 8.4 — decisions needed before dependent MVP behavior can be accepted as final.
- **P2 (can be validated later, subject to go-live requirements):** 3.5-3.8, 7.7-7.8, 8.2a-8.3, 8.5-8.6, 9.1-9.6b, 10.1-10.9 — operational/details that may follow, but must be confirmed before go-live if they affect security, compliance, retention, or operations.

*These are workshop facilitation priorities only; they do not change MoSCoW backlog priorities or MVP scope.*

## Technical clarification (for IT/security questions)

For hosting, backup, MFA, encryption, and security questions, BK FIRE is asked to confirm **business expectations and constraints** (e.g., who is responsible, acceptable downtime, retention period, access restrictions). Detailed technical standards/implementation choices may remain pending technical stakeholder review. No technical values are imposed by this questionnaire.

---

## 1. Advance recovery and deductions

**Related IDs:** FR-04, FR-05, FR-06, FR-08; BR-ADV-01, BR-ADV-02, BR-ADV-03, BR-ADV-04, BR-WRK-04, BR-INV-04, BR-INV-05; US-017, US-018, US-019, US-021, US-022, US-023.

**Current documented understanding (baseline):** Facturo must record advances received (FR-04/BR-ADV-01), track recovery/remaining balance (FR-04/BR-ADV-02/04), and apply advance deductions in progressive/final invoicing according to the applicable contractual rule (FR-05/FR-06/BR-ADV-03). The exact recovery formula and cases are **not confirmed**.

**Existing evidence (if any):** Interview Q4 reports "client provides an advance payment..."; Q15 reports an example: project 1,000M, advance 500M, progress invoice 300M, 50% of advance recovered => 150M deducted, customer pays 150M, later invoice should apply same recovery principle. This is **interview evidence/example**, not a formally approved general calculation rule.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 1.1 | Is the advance-recovery rule always a percentage of the advance applied to each progress invoice, or can it vary by contract/project? |  |  | Pending |  |  |
| 1.2 | How does BK FIRE calculate advance deduction on a progressive invoice? Please explain the rule in your own words, then confirm it using the interview example as reported (project worth 1,000 million units; advance 500 million; progress invoice 300 million; 50% of advance recovered = 150 million deducted; customer pays 150 million) and one real anonymized case. |  | Please attach one real anonymized case/example if available. | Pending |  |  |
| 1.3 | Is the deduction calculated on the gross progress amount, net amount, or another base? |  |  | Pending |  |  |
| 1.4 | How should multiple advances for the same project/contract be handled? |  |  | Pending |  |  |
| 1.5 | Can advance recovery differ for the final invoice (e.g., recover remaining balance)? What is the rule? |  |  | Pending |  |  |
| 1.6 | What happens if the calculated deduction exceeds the remaining available advance balance? |  |  | Pending |  |  |
| 1.7 | Are there cases where no advance deduction applies even though an advance exists? If yes, which cases? |  |  | Pending |  |  |
| 1.8a | Besides advance recovery, which other deductions may apply (retention/guarantee, penalties, other)? |  |  | Pending |  |  |
| 1.8b | For each deduction identified, what is the calculation base and rate/amount? (Cross-reference 3.3a — use one authoritative answer; do not record conflicting values.) |  | Please attach the applicable rule/policy or contract clause if available. | Pending |  |  |
| 1.8c | For each deduction identified, when is it applied and when is it released? (Cross-reference 3.3b — use one authoritative answer; do not record conflicting values.) |  |  | Pending |  |  |

---

## 2. Invoice numbering and uniqueness

**Related IDs:** FR-06, FR-07, FR-09, FR-15; BR-INV-03, BR-INV-07, BR-INV-08, BR-VAL-01, BR-EXT-01; US-020, US-024, US-025, US-029, US-034.

**Current documented understanding (baseline):** High-level requirement confirmed: invoice numbering must follow a unique and approved numbering convention (BR-INV-03 / FR-06). Detailed format, scope/reset, assignment timing, cancellation/void handling, credit-note numbering/reference, and Fatora continuity are **pending BK FIRE validation**. A proposed design structure exists in BR-INV-03 but is **not approved**.

**Existing evidence (if any):** Interview Q10 reports current software is Fatora. No numbering format/example found in existing markdown docs or extracted interview/backlog PDFs. DoD/traceability identify numbering as a blocking business-rule dependency.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 2.1 | What is the official invoice numbering format currently used by BK FIRE? Please provide a real anonymized example. |  | Please attach an anonymized invoice sample showing the number. | Pending |  |  |
| 2.2 | Is numbering unique globally, per year, per invoice type/series, per project, or another scope? |  |  | Pending |  |  |
| 2.3a | Does the numbering sequence reset (for example yearly) or continue continuously? |  |  | Pending |  |  |
| 2.3b | What is the current/next starting number Facturo should respect? |  | Please attach Fatora/export evidence if available. | Pending |  |  |
| 2.4 | At what business event is the official invoice number assigned? Please specify the exact step in BK FIRE's process (for example submission, approval, issuance/PDF generation, signature/stamp, or another step). |  |  | Pending |  |  |
| 2.5 | At which point, if any, may an invoice exist without an official number (for example draft stage)? If applicable, until which business event? |  |  | Pending |  |  |
| 2.6 | If an invoice is rejected before official issuance, what happens to its number/reference? |  |  | Pending |  |  |
| 2.7 | If an issued invoice is cancelled or voided, how should its number be handled according to BK FIRE's rule? Please describe the expected outcome and attach the applicable policy/rule if available. |  | Please attach the applicable policy/rule if available. | Pending |  |  |
| 2.8a | Do credit notes use the same numbering sequence as invoices or a separate sequence? |  |  | Pending |  |  |
| 2.8b | Must a credit note reference the original invoice number? If yes, how? |  | Please attach an anonymized credit-note sample if available. | Pending |  |  |
| 2.9 | If BK FIRE continues using Fatora during transition or coexistence, what numbering continuity rule must Facturo follow (continue sequence, separate sequence, or other)? Please provide an example. |  | Please attach Fatora numbering/export example if available. | Pending |  |  |

---

## 3. Taxes, stamp duty, retention and legal invoice information

**Related IDs:** FR-05, FR-06, FR-08, FR-12; BR-INV-02, BR-INV-04, BR-INV-05, BR-INV-06; US-020, US-021, US-022, US-023, US-024.

**Current documented understanding (baseline):** Invoices must contain required business/legal information (BR-INV-02) and be printable for BK FIRE signature/stamp process (FR-06/BR-INV-06). Taxes, stamp duty, exemptions, retention/guarantee, and mandatory legal mentions are **pending confirmation**.

**Existing evidence (if any):** Interview Q8 reports official invoices generally require company stamp and signature. Interview Q22 reports payment modalities should appear automatically and system should account for applicable tax arrangements, including VAT or exempt transactions, and required accounting information (reported evidence; details not specified).

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 3.0 | Which country/jurisdiction and which accounting/tax/legal framework apply to BK FIRE invoices and credit notes? Please provide the reference policy or advisor contact if applicable. |  | Please attach policy/reference if available. | Pending |  |  |
| 3.1 | Which taxes apply to BK FIRE invoices (for example VAT or other taxes), including exemptions or mixed cases? Please provide rules and an anonymized example. |  | Please attach an anonymized example/policy if available. | Pending |  |  |
| 3.2 | How is stamp duty applied (when, rate/amount, exemptions, calculation base)? |  | Please attach the applicable rule/policy if available. | Pending |  |  |
| 3.3a | If retention/guarantee is withheld, what is the calculation base and rate/amount? (Cross-reference 1.8a-1.8c — use one authoritative answer; do not record conflicting values.) |  | Please attach the applicable rule/contract clause if available. | Pending |  |  |
| 3.3b | When is retention/guarantee withheld and under what conditions is it released? (Cross-reference 1.8c — use one authoritative answer; do not record conflicting values.) |  |  | Pending |  |  |
| 3.4 | What mandatory legal/company information must appear on every invoice? Please provide a sample/anonymized invoice and indicate any differences for credit notes. |  | Please attach sample/anonymized invoice and credit note. | Pending |  |  |
| 3.5 | Which payment modalities/terms must appear automatically on invoices? |  | Please attach a sample invoice showing payment terms if available. | Pending |  |  |
| 3.6 | Are there required mentions for exempt transactions or other special cases? |  | Please attach sample/anonymized document if available. | Pending |  |  |
| 3.7 | Are progressive and final invoices subject to different legal mentions/calculation presentations? |  | Please attach examples of both if available. | Pending |  |  |
| 3.8 | Please provide one anonymized sample of each relevant document type (standard/progressive/final invoice, credit note) with mandatory mentions highlighted. |  | Please attach anonymized samples. | Pending |  |  |

---

## 4. Invoice preparation, review, approval and rejection

**Related IDs:** FR-06, FR-07, FR-14, FR-15; BR-INV-06, BR-VAL-01, BR-VAL-02, BR-VAL-03, BR-VAL-04, BR-ACC-01, BR-ACC-02; US-020, US-024, US-025, US-026, US-027, US-028, US-029, US-045.

**Current documented understanding (baseline):** Preparer creates/submits invoice (FR-07/US-020/025), authorized approver reviews/approves/rejects (US-026-028), rejection reason and resubmission are documented as expected/proposed behaviors (BR-VAL-03/04, US-028/029). Exact roles, SoD, and approval stages are **pending BK FIRE validation**.

**Existing evidence (if any):** Interview Q18 reports two people are directly involved in invoicing workflow. Q19 reports a team member creates invoices and the responsible person validates them. Q20/Q21 report invoice information should not be freely accessible to everyone; preparer/validator work on invoices; site person may view relevant invoice but must not change or participate in billing operations (reported evidence).

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 4.1 | Who is authorized to prepare/create/save invoice drafts? |  |  | Pending |  |  |
| 4.2a | Who may submit an invoice for review? |  |  | Pending |  |  |
| 4.2b | Who may review, approve, or reject an invoice? |  |  | Pending |  |  |
| 4.2c | Who may issue/finalize and generate the official printable invoice for signature/stamp? |  | Please attach approval policy/procedure if available. | Pending |  |  |
| 4.3 | Can the same person prepare and approve the same invoice (separation of duties)? If exceptions exist, specify them. |  |  | Pending |  |  |
| 4.4 | What are the required approval stages/statuses before an invoice is considered approved/ready for signature-stamp delivery? |  |  | Pending |  |  |
| 4.5 | Is a rejection reason mandatory? Who can see it? |  |  | Pending |  |  |
| 4.6a | After rejection, which corrections are allowed? |  |  | Pending |  |  |
| 4.6b | Who may resubmit the corrected invoice? |  |  | Pending |  |  |
| 4.6c | Must previous rejection/validation history be retained and visible? |  |  | Pending |  |  |
| 4.7 | At which business status is an invoice considered "official/issued" for BK FIRE? Please describe the exact step (for example after approval, PDF generation, signature/stamp, or delivery). |  |  | Pending |  |  |
| 4.8 | Who can view invoice amounts/statuses, and who is restricted (e.g., site manager view-only)? |  |  | Pending |  |  |
| 4.9 | Who physically signs/stamps the invoice and how is the signed copy handled/stored (scan upload, paper-only, both)? |  | Please attach the current procedure if available. | Pending |  |  |

---

## 5. Progressive invoices and final invoice conditions

**Related IDs:** FR-03, FR-04, FR-05, FR-06; BR-PRJ-03, BR-WRK-01, BR-WRK-02, BR-WRK-03, BR-WRK-04, BR-ADV-03, BR-INV-01; US-014, US-015, US-016, US-021, US-022, US-023.

**Current documented understanding (baseline):** Facturo must support work statements/attachements and progressive invoicing based on completed work (FR-05/BR-WRK-01/02), prevent duplicate invoicing of same completed work (FR-05, US-021/023 AC), and support final invoice preparation (US-023). Exact eligibility/validation/calculation/final-invoice conditions are **pending**.

**Existing evidence (if any):** Interview Q4/Q11/Q12/Q14/Q15/Q16/Q17 report progress-based billing (*facturation par attachement*), successive stage invoices plus final/closing billing document, traceability of stages/amounts, and need to show work amount, advance deduction, and amount to pay.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 5.1 | What information must a work statement/attachement contain to be usable for progressive invoicing? |  | Please attach a sample attachement/work statement if available. | Pending |  |  |
| 5.2 | Must a work statement/attachement be validated/approved before invoicing? If yes, by whom? |  |  | Pending |  |  |
| 5.3 | How is "completed work" measured for invoicing (percentage, quantities, milestones, amounts, other)? |  |  | Pending |  |  |
| 5.4 | How is the eligible amount for a progressive invoice calculated, including cumulative previously invoiced amounts? |  | Please attach an anonymized example if available. | Pending |  |  |
| 5.5 | What defines "same completed work" for duplicate-invoicing prevention (work statement line, amount, percentage, milestone, other)? |  |  | Pending |  |  |
| 5.6 | What conditions must be met before a final invoice can be prepared/issued? |  |  | Pending |  |  |
| 5.7a | Must the final invoice reconcile all prior progressive invoices and remaining advance balance? |  |  | Pending |  |  |
| 5.7b | If yes, how should that reconciliation be presented/calculated? |  | Please attach an anonymized example if available. | Pending |  |  |
| 5.8 | Can a progressive invoice be revised after issuance, or must corrections use a credit note/new invoice process? |  |  | Pending |  |  |

---

## 6. Credit notes, corrections and cancellations

**Related IDs:** FR-06, FR-07, FR-08, FR-09, FR-15; BR-INV-03, BR-INV-07, BR-INV-08, BR-VAL-04; US-028, US-029, US-033, US-034.

**Current documented understanding (baseline):** Facturo must support credit notes/corrections with history (FR-09/BR-INV-07/08) and control changes to issued invoices. Exact correction/cancellation/credit-note process is **pending BK FIRE validation**.

**Existing evidence (if any):** Interview Q13 reports: "We issue a facture d'avoir (credit note). A new invoice can then be prepared if needed." (reported evidence; not a detailed approved procedure).

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 6.1 | In which cases must a correction be handled by credit note versus a new corrected invoice? |  |  | Pending |  |  |
| 6.2 | Can an issued/signed/stamped invoice be modified? If not, what is the mandatory correction path? |  |  | Pending |  |  |
| 6.3 | Who is authorized to create/approve/issue a credit note? |  |  | Pending |  |  |
| 6.4a | What mandatory information must a credit note contain? Please provide an anonymized sample credit note. |  | Please attach anonymized credit-note sample. | Pending |  |  |
| 6.4b | Must the credit note reference the original invoice, and what reference fields are required? |  |  | Pending |  |  |
| 6.5 | When an invoice is cancelled/voided, what business effect must be recorded (status, balances, audit trail, numbering impact)? |  |  | Pending |  |  |
| 6.6 | After a credit note/cancellation, when may a replacement invoice be created and how is it linked to the original? |  |  | Pending |  |  |
| 6.7 | How should partial credit notes (partial amount correction) be handled? |  |  | Pending |  |  |
| 6.8 | Is cancellation before official issuance handled differently from cancellation/credit note after issuance? |  |  | Pending |  |  |

---

## 7. User roles, permissions and separation of duties

**Related IDs:** FR-01, FR-02, FR-03, FR-07, FR-08, FR-10, FR-12, FR-14, FR-15; BR-ACC-01, BR-ACC-02, BR-ACC-03, BR-ACC-04, BR-VAL-02; US-001 to US-005, US-014, US-026 to US-029, US-045; Permission Matrix ROLE-01 to ROLE-05.

**Current documented understanding (baseline):** Facturo requires role-based access and permission management (FR-14/BR-ACC-01/02). ROLE-01..05 and the permission matrix are **provisional/pending BK FIRE validation**. System-level audit traceability is mandatory (FR-15/MVP), and permission enforcement is required (US-045).

**Existing evidence (if any):** Interview Q18-Q21 reports limited access; preparer and validator work on invoices; site person can view relevant invoice but must not change or participate in billing operations. Permission Matrix section 8 records "differentiated access levels confirmed by company owner (reported by PO)", but detailed permissions are pending and evidence details are not recorded in this questionnaire.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 7.1 | Confirm the official user roles/categories to use in Facturo (or validate/rename ROLE-01..ROLE-05). |  |  | Pending |  |  |
| 7.2 | For each confirmed role, which actions are allowed? Please complete `../business-rules/PERMISSION_MATRIX.md` as the working worksheet during the meeting and record the completed version/reference in the evidence column. (Action scope to confirm: view/create/edit/submit/approve/reject/issue/record payment/create credit note/export/configure.) |  | Please attach/complete the permission matrix or approval policy; record the completed matrix version/reference. | Pending |  |  |
| 7.3 | Can a user have multiple roles? If yes, what restrictions apply? |  |  | Pending |  |  |
| 7.4a | Must site managers be restricted to specific projects only? |  |  | Pending |  |  |
| 7.4b | Who assigns site managers to projects and how are changes managed? |  |  | Pending |  |  |
| 7.5 | Which actions require separation of duties (e.g., preparer cannot approve same invoice)? |  |  | Pending |  |  |
| 7.6a | Who can create/deactivate users and change permissions? |  | Please attach the approval policy/procedure if available. | Pending |  |  |
| 7.6b | Is approval required before permission changes take effect? |  |  | Pending |  |  |
| 7.7 | Which data is considered sensitive and must have restricted access (amounts, margins, contracts, payments, customer financial history, etc.)? |  |  | Pending |  |  |
| 7.8 | Is an in-app screen for consulting action history required for the first release, or is it sufficient initially that the system records action traceability in the background for audit purposes (who did what, when, and on which record)? (Current backlog note: consultation screen is lower priority; background audit traceability and permission enforcement are mandatory.) |  |  | Pending |  |  |

---

## 8. Fatora relationship and data continuity

**Related IDs:** FR-02, FR-03, FR-06, FR-08, FR-09; BR-EXT-01, BR-INV-03; US-006, US-010, US-020, US-030, US-034.

**Current documented understanding (baseline):** The relationship between Fatora and Facturo is **not specified** (BR-EXT-01 / REQ section 6.2). Possible approaches documented: replace, coexist, import/export, or another approach defined by BK FIRE.

**Existing evidence (if any):** Interview Q10 reports BK FIRE currently uses Fatora. Q11 reports partial/progressive/stage billing is difficult in Fatora. No migration/import/export decision documented.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 8.1 | Should Facturo replace Fatora, coexist with it, or exchange data with it? |  |  | Pending |  |  |
| 8.2a | If coexistence is required, which system is the source of truth for invoices and credit notes? |  |  | Pending |  |  |
| 8.2b | Which system is the source of truth for customers, contracts, and payments? |  |  | Pending |  |  |
| 8.3 | Is historical data migration required (customers, projects, invoices, payments, advances, credit notes)? Which period/scope? |  |  | Pending |  |  |
| 8.4 | Must existing Fatora invoice/credit-note numbering be preserved or continued? |  | Please attach Fatora numbering/export example if available. | Pending |  |  |
| 8.5 | Are import/export formats needed (Excel/PDF/CSV/other)? For which objects? |  | Please attach a sample export/file format if available. | Pending |  |  |
| 8.6 | Who will validate migrated/imported data and what acceptance criteria apply? |  |  | Pending |  |  |

---

## 9. Notifications and reminders

**Related IDs:** FR-07, FR-11, FR-14, FR-15; BR-VAL-01 to BR-VAL-04 (workflow context); US-025, US-027, US-028, US-029, US-037, US-038, US-039. (No dedicated BR-NOTIF ID currently documented in `BUSINESS_RULES.md`; FR-11 is the canonical requirement.)

**Current documented understanding (baseline):** FR-11 requires notification centre/reminders for approvals, rejections, deadlines, invoices and payments; channels/recipients to be defined. User stories include in-app notifications and reminders (US-037-039, Could). Current docs do not confirm channels beyond in-app concept.

**Existing evidence (if any):** Interview confirms approval workflow exists (Q19) but does not specify notification channels/recipients. No written notification policy provided.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 9.1 | Which notification channels are required (in-app, email, WhatsApp, SMS, other)? |  |  | Pending |  |  |
| 9.2 | Which events must trigger notifications (submission, approval, rejection, due date, overdue payment, missing document, other)? |  |  | Pending |  |  |
| 9.3 | Who receives each notification type (by role/user)? |  |  | Pending |  |  |
| 9.4 | Are reminders mandatory for MVP or post-MVP? If mandatory, what frequency/escalation rules apply? |  |  | Pending |  |  |
| 9.5 | Are there confidentiality constraints on notification content (e.g., no amounts in external messages)? |  |  | Pending |  |  |
| 9.6a | What business time zone/calendar should apply to due dates and reminders? |  |  | Pending |  |  |
| 9.6b | Are there business-hours constraints for sending reminders? |  |  | Pending |  |  |

---

## 10. Hosting, backup, security and document retention

**Related IDs:** FR-10, FR-14, FR-15; BR-ACC-03, BR-DOC-01, BR-DOC-02, BR-DOC-03, BR-EXT-02; US-001, US-002, US-003, US-004, US-005, US-035, US-036, US-044, US-045. (No dedicated BR-SEC/BR-BACKUP/BR-RETENTION IDs currently documented in `BUSINESS_RULES.md`.)

**Current documented understanding (baseline):** Platform is internal (BR-EXT-02). REQ section 5 requires authentication, access control, traceability, data protection, backup, secure document access, and controls against inconsistent data entry. Detailed hosting/backup/retention/security standards are **not specified**.

**Existing evidence (if any):** Interview Q7 reports paper and electronic files are used and records are linked to customers. Q8 reports signed/stamped invoice process. Q20-Q21 indicate restricted access. No hosting/backup/retention policy provided.

| # | Question for BK FIRE | BK FIRE answer / decision | Evidence to attach / reference | Decision status | Responsible validator | Validation date |
|---|---|---|---|---|---|---|
| 10.1 | Where should Facturo be hosted (BK FIRE server/on-premise, cloud provider, country/region constraints)? |  |  | Pending |  |  |
| 10.2a | What backup frequency is required? |  | Please attach backup policy if available. | Pending |  |  |
| 10.2b | How long must backups be retained? |  |  | Pending |  |  |
| 10.2c | What restore/recovery time objective is expected? |  |  | Pending |  |  |
| 10.3 | Who is responsible for backups, restores, and infrastructure administration? |  |  | Pending |  |  |
| 10.4 | What document types must be stored (contracts, attachements, signed invoices, credit notes, supporting documents)? Any size/format restrictions? |  |  | Pending |  |  |
| 10.5 | How long must documents and financial records be retained? Are there legal/regulatory retention requirements BK FIRE follows? |  | Please attach retention policy/legal reference if available. | Pending |  |  |
| 10.6a | What access-security expectations does BK FIRE require for users (for example strong passwords, extra verification step, restricted devices)? Detailed technical implementation can be confirmed with IT/security stakeholders. |  | Please attach security policy if available. | Pending |  |  |
| 10.6b | What business expectations apply to activity logging and protection of sensitive data/documents? Detailed technical standards can be confirmed with IT/security stakeholders. |  | Please attach security policy if available. | Pending |  |  |
| 10.7 | Is there a confidentiality/NDA or data-handling constraint affecting prototype/demo/production data? |  | Please attach NDA/policy if available. | Pending |  |  |
| 10.8 | What availability/support expectations apply (business hours, acceptable downtime, incident contact)? |  |  | Pending |  |  |
| 10.9 | What document formats/sizes are accepted for uploads and who can access/download them? |  |  | Pending |  |  |

---

## Validation summary (to complete after BK FIRE review)

| Topic | Status summary | Key confirmed decisions | Remaining open points | Validator | Date |
|---|---|---|---|---|---|
| 1. Advance recovery and deductions | Pending |  |  |  |  |
| 2. Invoice numbering and uniqueness | Pending |  |  |  |  |
| 3. Taxes, stamp duty, retention and legal info | Pending |  |  |  |  |
| 4. Preparation/review/approval/rejection | Pending |  |  |  |  |
| 5. Progressive/final invoice conditions | Pending |  |  |  |  |
| 6. Credit notes/corrections/cancellations | Pending |  |  |  |  |
| 7. Roles/permissions/SoD | Pending |  |  |  |  |
| 8. Fatora relationship/data continuity | Pending |  |  |  |  |
| 9. Notifications/reminders | Pending |  |  |  |  |
| 10. Hosting/backup/security/retention | Pending |  |  |  |  |

## PO note (traceability)

After BK FIRE validation, update the impacted canonical documents by change control (no invented defaults): `BUSINESS_RULES.md`, `REQUIREMENTS_TRACEABILITY.md` (section 5), `REQUIREMENTS_VALIDATION_RECORD.md`, relevant `ACCEPTANCE_CRITERIA.md`, `PERMISSION_MATRIX.md`, and MVP/scope notes where decisions affect scope or acceptance. Do not mark rules confirmed without evidence.
