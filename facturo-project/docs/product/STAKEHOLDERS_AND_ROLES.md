# Stakeholders and Roles — Facturo

**Organization:** BK FIRE  
**Product:** Facturo  
**Owner:** Product Owner / Facturo project team  
**Status:** Draft — Pending validation by BK FIRE  
**Version:** 0.1

## 1. Purpose

This document identifies the stakeholder groups and the user roles currently proposed for Facturo. It distinguishes people involved in the project from people who may use the platform.

## 2. Project stakeholders

| Stakeholder | Current understanding | Points to clarify |
|---|---|---|
| BK FIRE management / owner | Business stakeholder who provides direction and feedback | Who is the official decision-maker and requirements approver? |
| BK FIRE employees | Potential users of Facturo | Which employees will use the platform, and for which tasks? |
| Facturo project team | Student team responsible for analysis, design, development, and testing | Confirm team responsibilities and communication process |
| Product Owner | Coordinates product discovery, requirements, prioritization, and communication with BK FIRE | Confirm the team's internal PO responsibilities |

The actual names and company-side responsibilities have not yet been confirmed.

## 3. User roles proposed in the initial requirements document

| Proposed role | Responsibility described in the initial proposal | Details requiring confirmation |
|---|---|---|
| Responsable BK FIRE | General supervision | What information can this role view? Can it validate or modify records? |
| Préparateur de factures | Invoice preparation | Can this role create, edit, submit, or delete invoices? |
| Responsable valideur | Invoice validation | Can this role approve, reject, or return invoices for correction? |
| Responsable de chantier | Consultation of authorized information | Which projects and financial details can this role access? |
| Administrateur applicatif | Application account and permission administration | Can this role access business/financial data, or only manage accounts and permissions? |

These are proposed roles from the initial document, not confirmed employee assignments or a finalized access-control model.

## 4. Permission questions to resolve

For each role, BK FIRE must clarify whether the user can:
- View customer information.
- Create or modify customer records.
- View projects and contracts.
- Create or modify project records.
- Prepare invoices.
- Modify invoices before submission.
- Submit invoices for validation.
- Approve or reject invoices.
- View payment and financial information.
- Manage supporting documents and attachments.
- Access reports and dashboards.
- Manage user accounts and permissions.

Additional questions:
1. Can one employee have several roles?
2. Can the person who prepares an invoice approve that same invoice?
3. Who can see sensitive financial information?
4. Are permissions different depending on the project or department?
5. Who authorizes the creation, modification, and deactivation of user accounts?
6. Who is responsible for validating the final roles and permissions?

## 5. Access-control matrix

Do not fill in permissions by guessing. Complete this matrix after the company clarifies its rules.

| Action | Responsable BK FIRE | Préparateur de factures | Responsable valideur | Responsable de chantier | Administrateur applicatif |
|---|---|---|---|---|---|
| View customers | To confirm | To confirm | To confirm | To confirm | To confirm |
| Manage customers | To confirm | To confirm | To confirm | To confirm | To confirm |
| View projects | To confirm | To confirm | To confirm | To confirm | To confirm |
| Manage projects | To confirm | To confirm | To confirm | To confirm | To confirm |
| Prepare invoices | To confirm | To confirm | To confirm | To confirm | To confirm |
| Approve/reject invoices | To confirm | To confirm | To confirm | To confirm | To confirm |
| View financial information | To confirm | To confirm | To confirm | To confirm | To confirm |
| Manage user accounts | To confirm | To confirm | To confirm | To confirm | To confirm |

## 6. Validation

| Item | Status |
|---|---|
| Initial proposed roles recorded | Completed |
| Actual employees mapped to roles | Pending |
| Responsibilities confirmed | Pending |
| Permission matrix validated | Pending |
| Company approver identified | Pending |

**Important:** Do not implement role permissions based only on this draft. Obtain confirmation from BK FIRE first.
