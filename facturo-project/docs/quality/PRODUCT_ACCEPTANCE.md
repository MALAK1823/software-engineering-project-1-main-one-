# Facturo — Product Acceptance

## 1. Document Information

| Field | Value |
|---|---|
| Project | Facturo — BK FIRE |
| Document | Product Acceptance |
| Version | 1.0 |
| Status | Initial proposal |
| Owner | Product Owner |
| Validation authority | Product Owner, with BK FIRE confirmation where required |

## 2. Purpose

This document defines the process used by the Product Owner to evaluate and accept functionality delivered by the development team.

Its objectives are to:

- Verify that implemented functionality satisfies business requirements.
- Check compliance with the associated acceptance criteria.
- Ensure that the delivered functionality provides the expected business value.
- Identify missing functionality and defects.
- Maintain a traceable record of product acceptance decisions.

Product acceptance is based on agreed requirements, user stories and acceptance criteria.

## 3. Principles of Product Acceptance

The following principles apply:

1. Acceptance must be based on documented requirements, not personal assumptions.
2. Each user story must have clear and testable acceptance criteria.
3. All mandatory acceptance criteria must be satisfied.
4. The functionality must comply with the agreed Definition of Done.
5. Unconfirmed BK FIRE business rules must not be invented.
6. Acceptance decisions must be documented.
7. Critical defects prevent acceptance.
8. Acceptance of one feature does not automatically imply acceptance of the entire product.

## 4. Product Acceptance Process

The acceptance process consists of the following steps.

### Step 1 — Review the User Story

The Product Owner checks:

- The purpose of the story.
- The intended user.
- The expected business value.
- The acceptance criteria.
- Any dependencies or unresolved business questions.

### Step 2 — Verify the Delivered Functionality

The Product Owner reviews the implementation through a demonstration or appropriate testing.

The verification checks whether:

- The expected functionality is available.
- The user can complete the intended operation.
- The acceptance criteria are satisfied.
- The interface and behavior are consistent with the agreed requirements.
- Relevant error cases are handled.

### Step 3 — Verify Business Rules

For Facturo, particular attention must be given to:

- Invoice preparation and validation.
- Advance management.
- Invoice calculations.
- Tax treatment.
- Invoice numbering.
- Payment tracking.
- User permissions.
- Project and contract relationships.

Business rules that require confirmation from BK FIRE must be validated before the related functionality can be accepted.

### Step 4 — Record the Acceptance Decision

The Product Owner records one of the following outcomes:

| Decision | Meaning |
|---|---|
| Accepted | All required acceptance criteria are satisfied. |
| Rejected | One or more important acceptance criteria are not satisfied. |
| Pending clarification | A business rule or requirement needs clarification. |
| Pending correction | Identified defects or missing functionality must be addressed. |

### Step 5 — Communicate the Result

The Product Owner communicates the decision to the development team.

If the functionality is rejected or pending, the reasons and required corrections must be documented.

## 5. Acceptance Checklist

Before accepting a user story, the Product Owner verifies:

### Business Requirements

- [ ] The implementation corresponds to the agreed user story.
- [ ] The expected business value is delivered.
- [ ] All mandatory acceptance criteria are satisfied.
- [ ] No critical business requirement is missing.

### Functional Behavior

- [ ] The expected operation works correctly.
- [ ] Relevant error cases are handled.
- [ ] The functionality behaves consistently with related features.
- [ ] No critical defect prevents normal use.

### Security and Permissions

- [ ] The functionality respects the confirmed access-control requirements.
- [ ] Unauthorized operations are prevented.
- [ ] Sensitive information is appropriately protected.

### Facturo Business Rules

- [ ] Calculations follow confirmed BK FIRE rules.
- [ ] Invoice workflows respect confirmed procedures.
- [ ] Financial information is consistent.
- [ ] Relevant traceability requirements are respected.

### Completion and Evidence

- [ ] The development team confirms that the Definition of Done is satisfied.
- [ ] The functionality can be demonstrated.
- [ ] Relevant test evidence is available.
- [ ] The acceptance decision is recorded.

## 6. Acceptance Record Template

The following template must be completed for each user story submitted for product acceptance.

### Product Acceptance Record

| Field | Information |
|---|---|
| Story ID | US-XXX |
| Story title | [Title] |
| Epic | [Epic] |
| Sprint | [Sprint number] |
| Submission date | [Date] |
| Reviewed by | Product Owner |
| Development status | [Done / Not Done] |

#### Acceptance Criteria Verification

| Criterion ID | Acceptance criterion | Result | Evidence / Comments |
|---|---|---|---|
| AC-XXX | [Criterion] | [Pass / Fail / Pending] | [Evidence] |
| AC-XXX | [Criterion] | [Pass / Fail / Pending] | [Evidence] |

#### Defects or Missing Requirements

[Describe any identified problems.]

#### Business Clarifications Required

[Record any unresolved questions requiring BK FIRE confirmation.]

#### Final Decision

- [ ] Accepted
- [ ] Rejected
- [ ] Pending clarification
- [ ] Pending correction

**Comments:**

[Explain the decision and any required follow-up actions.]

**Decision date:** [Date]

## 7. Acceptance and Rejection Rules

A user story may be accepted when:

- All mandatory acceptance criteria pass.
- The Definition of Done is satisfied.
- No critical defect remains.
- Required business rules have been confirmed.
- Sufficient verification evidence exists.

A user story must not be accepted when:

- Mandatory acceptance criteria fail.
- Critical functionality is missing.
- Unauthorized access is possible.
- Financial calculations contradict confirmed business rules.
- A critical business decision has been replaced by an unsupported assumption.

Minor improvements that do not violate acceptance criteria may be recorded as future backlog items rather than automatically blocking acceptance.

## 8. Relationship with Other Project Documents

| Document | Relationship |
|---|---|
| REQUIREMENTS.md | Defines the functional and non-functional requirements. |
| REQUIREMENTS_TRACEABILITY.md | Connects requirements to implementation and verification evidence. |
| USER_STORIES.md | Defines user needs and expected functionality. |
| ACCEPTANCE_CRITERIA.md | Defines the conditions for each user story. |
| DEFINITION_OF_DONE.md | Defines the team's completion standard. |
| PRODUCT_BACKLOG.md (or canonical backlog baseline: `../backlog/USER_STORIES.md` + `../backlog/PRIORITIZATION.md`) | Records and prioritizes product work. |
| DECISION_LOG.md (to be created) | Records important product and business decisions. |
| PERMISSION_MATRIX.md | Documents access-control requirements. |

## 9. Responsibilities

| Actor | Responsibility |
|---|---|
| Product Owner | Evaluates delivered functionality and records product acceptance decisions. |
| Development Team | Implements, tests and demonstrates functionality that satisfies the Definition of Done. |
| BK FIRE Stakeholders | Clarify and validate business rules and company-specific requirements. |
| Scrum Master | Facilitates the Scrum process and helps address impediments; does not replace the PO's product acceptance responsibility. |

## 10. Review and Maintenance

This document should be reviewed when:

- Acceptance practices change.
- New business requirements are introduced.
- The Definition of Done is updated.
- The project introduces new types of functionality.
- Feedback from BK FIRE requires changes to acceptance procedures.

All acceptance decisions must remain traceable.
