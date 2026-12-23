# Facturo — Permission Matrix

## 1. Document Information

| Field | Value |
|---|---|
| Project | Facturo — BK FIRE |
| Document | Permission Matrix |
| Version | 1.0 |
| Status | Initial draft — requires BK FIRE validation |
| Owner | Product Owner |
| Last updated | 23 December 2026 |

## 2. Purpose

This document defines the access-control requirements for Facturo.

BK FIRE has confirmed that the platform will be used by different categories of users who do not necessarily have the same access rights.

The purpose of this matrix is to identify:
- The different user categories.
- The resources each category may access.
- The operations each category may perform.
- The actions requiring special authorization.
- The permissions that still need confirmation from BK FIRE.

**Important:** The role categories below are provisional. Their exact names, responsibilities and permissions must be confirmed by BK FIRE before implementation is considered definitive.

## 3. Provisional User Categories

| ID | Provisional category | General responsibility |
|---|---|---|
| ROLE-01 | Application Administrator | Application and user administration |
| ROLE-02 | BK FIRE Manager | Management-level access and oversight |
| ROLE-03 | Invoice Preparer | Preparation of invoices and related information |
| ROLE-04 | Invoice Approver | Review and approval of invoices |
| ROLE-05 | Site Manager | Providing project and work-progress information |

These categories are working assumptions derived from the initial analysis. They do not constitute a confirmed company organization chart.

## 4. Permission Types

| Permission | Description |
|---|---|
| View | Consult information |
| Create | Add a new record |
| Edit | Modify an existing record |
| Submit | Send an item for review or approval |
| Approve | Approve an item |
| Reject | Reject an item and provide a reason |
| Issue | Officially issue or finalize an invoice |
| Delete | Remove a record, subject to applicable restrictions |
| Export | Download or export information |
| Manage access | Create users and assign or modify permissions |

## 5. Initial Permission Matrix

**Legend:**
- `TBD` — Permission must be confirmed by BK FIRE.
- `✓` — Confirmed permission.
- `✗` — Confirmed restriction.
- No permission is considered approved merely because it appears in this draft.

| Resource / Operation | Admin | Manager | Preparer | Approver | Site Manager |
|---|---|---|---|---|---|
| User management | TBD | TBD | TBD | TBD | TBD |
| Customer records — View | TBD | TBD | TBD | TBD | TBD |
| Customer records — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Projects — View | TBD | TBD | TBD | TBD | TBD |
| Projects — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Contracts — View | TBD | TBD | TBD | TBD | TBD |
| Contracts — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Work progress — View | TBD | TBD | TBD | TBD | TBD |
| Work progress — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Advances — View | TBD | TBD | TBD | TBD | TBD |
| Advances — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Invoices — View | TBD | TBD | TBD | TBD | TBD |
| Invoices — Create/Edit | TBD | TBD | TBD | TBD | TBD |
| Invoices — Submit | TBD | TBD | TBD | TBD | TBD |
| Invoices — Approve/Reject | TBD | TBD | TBD | TBD | TBD |
| Invoices — Issue | TBD | TBD | TBD | TBD | TBD |
| Payments — View | TBD | TBD | TBD | TBD | TBD |
| Payments — Record/Edit | TBD | TBD | TBD | TBD | TBD |
| Documents — View/Download | TBD | TBD | TBD | TBD | TBD |
| Documents — Upload | TBD | TBD | TBD | TBD | TBD |
| Reports — View/Export | TBD | TBD | TBD | TBD | TBD |
| Audit history — View | TBD | TBD | TBD | TBD | TBD |

## 6. Access-Control Requirements

The following requirements are proposed for validation:

- **AC-01:** Each user must authenticate before accessing protected platform functionality.
- **AC-02:** Each user must have an assigned access profile.
- **AC-03:** The platform must enforce permissions on the backend, not only hide unavailable buttons in the interface.
- **AC-04:** Users must not access resources outside their authorized scope.
- **AC-05:** Sensitive actions, including invoice approval and issuance, must be restricted to authorized users.
- **AC-06:** Changes to user permissions must be controlled and traceable.
- **AC-07:** Unauthorized actions must be rejected.
- **AC-08:** The system must preserve an audit trail for relevant sensitive operations.

These are proposed system requirements and should be reviewed with BK FIRE.

## 7. Questions Requiring BK FIRE Confirmation

Before finalizing the matrix, the following questions must be answered:

1. What are the exact categories of users working at BK FIRE?
2. Can one person have multiple roles?
3. Who can create and modify customer records?
4. Who can create projects and register contracts?
5. Who enters work-progress information?
6. Who can create, modify and submit invoices?
7. Who approves or rejects invoices?
8. Can the same person prepare and approve an invoice?
9. Who can officially issue an invoice?
10. Who can record advances and customer payments?
11. Should site managers access only their assigned projects?
12. Who can view financial reports?
13. Who can download or export financial documents?
14. Who can create users and change their permissions?
15. Can any user delete records, or must records be archived instead?

## 8. Validation Record

| Item | Status |
|---|---|
| Existence of different user categories | Confirmed by company owner, as reported by PO |
| Exact user categories | Pending |
| Role responsibilities | Pending |
| Permission assignments | Pending |
| Approval authority | Pending |
| Project-level access restrictions | Pending |
| Final permission matrix | Pending BK FIRE validation |

## 9. Change Management

Any modification to the permission matrix must:

1. Be documented by the Product Owner.
2. Identify the affected roles and resources.
3. Be reviewed with the relevant BK FIRE stakeholder.
4. Be recorded in the project decision log when it represents a business decision.
5. Be reflected in the requirements and acceptance criteria where necessary.
6. Be communicated to the development team.

## 10. Final Note

This document establishes a structured starting point for Facturo's access-control requirements.

The existence of differentiated access rights is confirmed. The detailed role definitions and permission assignments remain subject to clarification and validation by BK FIRE.

No provisional permission in this document should be treated as an approved business rule.
