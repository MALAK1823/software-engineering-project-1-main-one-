# Facturo — Product Backlog Prioritization

**Product:** Facturo  
**Organization:** BK FIRE  
**Document:** Product Backlog Prioritization  
**Version:** 1.0  
**Status:** Initial prioritization proposal  
**Owner:** Product Owner  
**Related documents:** `PRODUCT_VISION.md`, `PROJECT_SCOPE.md`, `REQUIREMENTS.md`, `USER_STORIES.md`

---

## 1. Purpose

This document explains the approach used to prioritize Facturo's Product Backlog.

The objective is to ensure that development focuses first on the functionalities that provide the greatest business value to BK FIRE, while considering dependencies, risks and implementation constraints.

The Product Owner is responsible for maintaining the Product Backlog and its ordering, taking into account stakeholder feedback and the needs of the organization.

The priorities in this document are initial proposals and may evolve as requirements are refined and business decisions are confirmed.

## 2. Prioritization Method

Facturo uses the MoSCoW prioritization method.

| Priority | Meaning | Interpretation |
|---|---|---|
| Must Have | Essential | Required for the initial usable product. |
| Should Have | Important | Provides significant value but can be delivered after essential functionality. |
| Could Have | Desirable | Adds value but is not essential for the initial release. |
| Won't Have (this release) | Excluded for now | Not planned for the current release. |

A Must Have feature should be justified by a critical business need, dependency or operational requirement.

## 3. Prioritization Criteria

The Product Owner considers the following criteria when ordering backlog items:

### 3.1 Business Value
How much does the functionality contribute to BK FIRE's daily operations and business objectives?

### 3.2 Business Criticality
Is the functionality necessary for essential invoicing, financial monitoring or project management activities?

### 3.3 Dependencies
Does another functionality need to exist before this item can be implemented or used?

### 3.4 Risk Reduction
Does the functionality reduce important operational, financial, security or data-integrity risks?

### 3.5 User Impact
How many users or business activities benefit from the functionality?

### 3.6 Implementation Effort
What is the estimated development complexity and effort?

Effort is considered when ordering work, but a high-value requirement should not automatically be deprioritized simply because it is technically complex.

## 4. Initial Epic Prioritization

| Epic | Description | Initial Priority | Reason |
|---|---|---|---|
| EP-01 | Authentication and User Management | Must Have | Access must be controlled before sensitive business information is exposed. |
| EP-02 | Customer Management | Must Have | Customer records are needed for project and invoice operations. |
| EP-03 | Project and Contract Management | Must Have | Project and contract information is central to Facturo's invoicing process. |
| EP-04 | Work Progress and Situations | Must Have | Progressive invoicing depends on work-related information. |
| EP-05 | Advance Management | Must Have | Advances and their recovery are important to the invoicing process. |
| EP-06 | Invoice Preparation and Generation | Must Have | Invoicing is a central purpose of Facturo. |
| EP-07 | Invoice Validation Workflow | Must Have | Review and approval help control invoice processing. |
| EP-08 | Payment Tracking | Must Have | BK FIRE needs to monitor received payments and outstanding balances. |
| EP-09 | Credit Notes and Corrections | Should Have | Important for handling invoice adjustments, subject to confirmed processes. |
| EP-10 | Document Management | Should Have | Centralized supporting documents improve traceability and organization. |
| EP-11 | Notifications and Reminders | Could Have | Useful for workflow communication, but notification channels and rules need confirmation. |
| EP-12 | Dashboard, Reports and Search | Should Have | Supports financial monitoring and access to information. |
| EP-13 | Audit and Traceability | Must Have | Relevant actions and access to sensitive information need appropriate traceability. |

These are preliminary priorities. The final MVP scope must be consistent with available time, dependencies, stakeholder needs and BK FIRE validation.

## 5. Initial User Story Prioritization

| User Story IDs | Functionality | Proposed Priority |
|---|---|---|
| US-001 to US-004 | Login and initial user/role management | Must |
| US-005 | Update or deactivate user accounts | Should |
| US-006 to US-007 | Create and view customers | Must |
| US-008 to US-009 | Update and search customers | Should |
| US-010 to US-012 | Create projects, record contracts and view project details | Must |
| US-013 | Update project information | Should |
| US-014 to US-015 | Record progress and submit work statements | Must |
| US-016 | Consult work statements | Should |
| US-017 to US-019 | Record, consult and track advances | Must |
| US-020 to US-024 | Prepare progressive/final invoices and generate printable documents | Must |
| US-025 to US-029 | Submit, review, approve, reject and resubmit invoices | Must |
| US-030 | Record received payments | Must |
| US-031 | Consult payment history | Should |
| US-032 | Monitor outstanding balances | Must |
| US-033 to US-034 | Invoice corrections and credit notes | Should |
| US-035 to US-036 | Attach and consult documents | Should |
| US-037 to US-039 | Notifications and reminders | Could |
| US-040 to US-041 | Dashboard and financial/project monitoring | Must |
| US-042 to US-043 | Reports and search | Should |
| US-044 to US-045 | Action history and permission enforcement | Must |

## 6. Dependencies and Recommended Implementation Order

The following sequence is a proposed logical implementation order, not a fixed Sprint commitment.

| Order | Area | Dependencies |
|---|---|---|
| 1 | Authentication and permissions | Initial role and permission decisions |
| 2 | Customer management | Authentication and access control |
| 3 | Project and contract management | Customer management |
| 4 | Work progress and situations | Project and contract information |
| 5 | Advance management | Project and contract information |
| 6 | Invoice preparation | Customers, projects, contracts, work statements and advance information |
| 7 | Invoice validation | Invoice preparation |
| 8 | Invoice document generation | Invoice data and required validation status |
| 9 | Payment tracking | Invoice records |
| 10 | Dashboard and reports | Reliable project, invoice and payment data |
| 11 | Additional functions | Confirmed business needs and available capacity |

Dependencies must be reviewed with the development team during refinement.

## 7. MVP Prioritization Principles

The initial MVP should focus on supporting the essential business flow:

1. Secure access based on approved permissions.
2. Customer and project management.
3. Contract and work-progress information.
4. Advance recording and tracking.
5. Progressive and final invoice preparation.
6. Invoice review and validation.
7. Printable invoice generation.
8. Payment recording and outstanding-balance monitoring.
9. Essential financial and operational monitoring.

The MVP should not be considered finalized until the Product Owner has reviewed its scope with BK FIRE and the development team.

## 8. Items Not Planned for the Initial Release

The following capabilities should not be assumed to be part of the current release without an explicit business decision:

- Online payment processing.
- A customer-facing portal.
- AI-based functionality.
- Automated integrations with external systems.
- Additional notification channels not yet approved.

These exclusions should be revisited only if stakeholder needs or project scope change.

## 9. Prioritization Review and Change Management

The Product Owner reviews backlog ordering when:

- BK FIRE identifies a new or changing business need.
- A business rule is clarified.
- A technical dependency or risk is discovered.
- The development team provides updated effort estimates.
- Feedback is received during a Sprint Review.
- The available project time or resources change.

Changes to priorities must be reflected in the Product Backlog and, when relevant, the decision log and requirements traceability matrix.

## 10. Open Decisions

The following matters may affect prioritization:

- Final role and permission definitions.
- Detailed progressive invoicing and advance recovery rules.
- Invoice approval stages.
- The relationship between Facturo and Fatora.
- Legal invoice requirements.
- MVP delivery constraints and available development capacity.

The Product Owner must seek clarification from BK FIRE for business decisions and coordinate with the development team on technical dependencies.

---

**Document status:** Initial prioritization proposal. Priorities are maintained by the Product Owner and remain subject to refinement and stakeholder feedback.
