# Facturo — Definition of Done (DoD)

## 1. Document Information

| Field | Value |
|---|---|
| Project | Facturo — BK FIRE |
| Document | Definition of Done |
| Version | 1.1 |
| Status | Initial proposal — team validation required |
| Owner | Development Team |
| Product Acceptance | Product Owner |

## 2. Purpose

The Definition of Done (DoD) establishes the minimum quality conditions that must be satisfied before a development task or user story can be considered complete.

Its objectives are to:

- Ensure consistent development quality.
- Prevent incomplete or unreliable functionality from being considered finished.
- Verify that implemented features satisfy their acceptance criteria.
- Ensure security and access-control requirements are respected.
- Promote automated testing and continuous integration.
- Ensure that completed functionality is integrated, executable and demonstrable.

The DoD applies to all development work and must be agreed upon by the development team.

## 3. Levels of Completion

The Definition of Done applies at two complementary levels.

### 3.1 Technical Task

A technical task represents a small unit of development work, such as implementing a component, creating an API endpoint or modifying a database structure.

A technical task is Done when:

- Its implementation is completed.
- Its relevant automated tests are added or updated.
- The code has been reviewed by another team member.
- The changes have been merged into the appropriate shared branch.
- The build and relevant automated tests pass.
- No unresolved merge conflicts remain.

### 3.2 User Story

A user story represents a functional capability delivered to the user.

A user story is Done when:

- All its associated technical tasks are Done.
- All its Given/When/Then acceptance criteria are satisfied.
- The functionality is integrated and executable.
- Relevant automated tests pass.
- No critical or blocking defects remain.
- The functionality can be demonstrated during the Sprint Review.
- The delivered functionality contributes to a usable Increment.

Completing individual technical tasks does not automatically mean that the corresponding user story is Done.

## 4. General Completion Criteria

### 4.1 Functional Requirements

- [ ] The functionality has been implemented according to its user story.
- [ ] All Given/When/Then acceptance criteria have been validated.
- [ ] Expected behavior has been verified.
- [ ] Relevant error and exceptional cases have been handled.
- [ ] No known critical or blocking functional issue remains unresolved.
- [ ] The functionality can be demonstrated during the Sprint Review when the story is considered Done.

### 4.2 Code Quality and Review

- [ ] Code follows the project's established conventions.
- [ ] Code is readable and maintainable.
- [ ] No unnecessary duplication has been introduced.
- [ ] Temporary debugging code has been removed.
- [ ] Relevant validation and error handling are implemented.
- [ ] Code has been reviewed by at least one other team member.
- [ ] Review feedback has been addressed before merging.
- [ ] Changes have been merged into the appropriate shared branch.
- [ ] No unresolved merge conflicts remain.

Code review and integration are mandatory completion criteria, not optional activities.

### 4.3 Testing and Continuous Integration

- [ ] Relevant automated unit tests have been added or updated.
- [ ] Relevant automated integration tests have been added or updated.
- [ ] Existing automated tests continue to pass.
- [ ] Tests cover the important expected and exceptional behaviors.
- [ ] The CI pipeline completes successfully on the relevant branch.
- [ ] The application builds successfully.
- [ ] No critical or blocking regression has been identified.
- [ ] Manual verification has been performed where automated testing is insufficient.

Automated tests and continuous integration help ensure that new changes do not break previously implemented functionality.

### 4.4 Security and Access Control

- [ ] Authentication requirements are respected.
- [ ] Backend authorization checks are implemented where applicable.
- [ ] Users cannot perform unauthorized operations.
- [ ] Sensitive information is not unnecessarily exposed.
- [ ] Input validation is implemented.
- [ ] No real credentials or secrets are committed to the repository.
- [ ] Relevant security checks have been performed.

### 4.5 Interface and User Experience

- [ ] The interface is consistent with the project's design.
- [ ] Forms and controls behave correctly.
- [ ] Loading, success and error states are handled where applicable.
- [ ] The interface is usable at supported screen sizes.
- [ ] Navigation and feedback are understandable.
- [ ] The functionality can be demonstrated in its integrated application context.

### 4.6 Documentation

- [ ] Relevant technical documentation has been updated.
- [ ] API documentation has been updated when applicable.
- [ ] Configuration requirements are documented.
- [ ] Important implementation decisions are recorded.
- [ ] Relevant changes to requirements or business rules are documented.

### 4.7 Integration and Build

- [ ] The implementation is integrated into the appropriate shared branch.
- [ ] The application builds successfully after integration.
- [ ] The CI pipeline passes after integration.
- [ ] No unresolved merge conflicts remain.
- [ ] The feature works with the relevant existing components.
- [ ] The integrated functionality is executable and ready for demonstration.

## 5. Facturo-Specific Completion Criteria

In addition to the general criteria, certain features require specific verification.

| Feature | Additional verification |
|---|---|
| Authentication | Login, logout and protected access behave correctly. |
| User management | Confirmed user roles and permissions are enforced. |
| Customer management | Required customer information is validated. |
| Project management | Project information and related records remain consistent. |
| Contract management | Contract information and associated documents are correctly handled. |
| Work progress | Progress records are correctly associated with projects. |
| Advance management | Financial values follow confirmed BK FIRE business rules. |
| Invoice preparation | Invoice data follows confirmed requirements and calculations. |
| Invoice approval | Only authorized users can approve or reject invoices. |
| Invoice issuance | Issuance follows the confirmed workflow and numbering rules (high-level requirement: unique/approved numbering convention; detailed numbering rules pending BK FIRE validation per BR-INV-03). |
| Payment tracking | Payments are correctly associated with invoices and relevant actions are traceable. |
| Financial reporting | Displayed values are consistent with stored data and confirmed calculation rules. |
| Document management | Document access and storage respect authorization requirements. |

### 5.1 Business Rule Validation

For Facturo, a feature cannot be considered Done if it relies on an invented or unvalidated critical business rule.

In particular:

- [ ] Tax calculations follow rules confirmed by BK FIRE.
- [ ] Advance recovery calculations follow confirmed business rules.
- [ ] Invoice numbering follows the confirmed high-level requirement (unique and approved numbering convention); detailed numbering rules remain pending BK FIRE validation per BR-INV-03, and any story dependent on unconfirmed critical numbering rules remains blocked/pending business validation.
- [ ] Retention and deduction calculations follow confirmed requirements.
- [ ] Approval and issuance workflows follow confirmed company procedures.
- [ ] Relevant financial calculations have been verified.

If a critical business rule has not been confirmed by BK FIRE, the affected story must remain blocked or pending business validation. The development team must not invent a rule to mark the story Done.

### 5.2 Audit and Traceability

For sensitive operations, where applicable:

- [ ] The system records who performed the action.
- [ ] The date and time of the action are recorded.
- [ ] The nature of the action is recorded.
- [ ] Relevant changes to important records can be traced.
- [ ] Unauthorized or rejected operations are handled appropriately.

This is particularly important for invoice preparation, approval, issuance, payment recording and other sensitive financial operations.

## 6. Definition of Done vs. Product Acceptance

These concepts must remain distinct.

### Definition of Done

- Owned and maintained by the Development Team.
- Establishes technical and quality completion criteria.
- Applies consistently to development work.
- Ensures that completed work meets the team's agreed quality standard.

### Product Acceptance

- Led by the Product Owner.
- Checks whether the delivered functionality satisfies the agreed business requirements and acceptance criteria.
- May involve validation with BK FIRE when business confirmation is necessary.
- Determines whether the delivered functionality is acceptable from the product perspective.

A technically Done feature is not automatically accepted by the Product Owner.

The Definition of Done establishes the quality standard; Product Acceptance verifies that the expected product value has been delivered.

## 7. Handling Incomplete Work

If one or more mandatory criteria are not satisfied:

1. The task or story must not be marked Done.
2. Remaining work must be documented.
3. The item remains open or returns to development.
4. The team addresses the missing criteria.
5. The item is verified again before being marked Done.

If a required business decision is missing, the relevant story remains pending clarification or validation.

Exceptions must be explicitly documented and must not bypass essential security, testing or business requirements.

## 8. Team Validation

This document is an initial proposal.

The development team must review and agree on the technical criteria before adopting it as the official Definition of Done.

| Validation item | Status |
|---|---|
| Functional criteria | Proposed |
| Code review requirements | Proposed |
| Automated testing requirements | Proposed |
| Continuous integration requirements | Proposed |
| Security criteria | Proposed |
| Documentation criteria | Proposed |
| Integration and build criteria | Proposed |
| Team agreement | Pending |

## 9. Review and Maintenance

The Definition of Done should be reviewed periodically.

It may be updated when:

- New quality requirements emerge.
- The architecture or technology changes.
- Testing practices improve.
- Security requirements evolve.
- The team identifies recurring quality problems.

Any modification should be agreed upon by the development team and communicated to all relevant members.

## 10. Final Principle

A task is not Done simply because its code has been written.

A user story is Done only when its implementation is reviewed, tested, integrated, built successfully, satisfies its acceptance criteria and is ready to be demonstrated as part of a usable Increment.
