# Project Management Plan

**Purpose:** A lightweight operating plan for one maintainer. The following controls are proposed for future work. They do not imply that past phases followed a formal schedule.

## Delivery method

Use short, risk-driven iterations. Select one operator need, identify the affected data and interfaces, define an observable acceptance criterion, then implement and verify a small change. Use the [WBS](03_Work_Breakdown_Structure.md) to estimate effort and the [roadmap](04_Project_Roadmap.md) to order dependencies.

```mermaid
flowchart LR
 A[Operator need] --> B[Requirement and acceptance test]
 B --> C[Impact and cost review]
 C --> D{Owner decision}
 D -->|Defer| E[Backlog]
 D -->|Approve| F[Implement]
 F --> G{Evidence meets criterion}
 G -->|No| F
 G -->|Yes| H[Record and release]
```

## Planning and resources

| Control | Operating rule | Evidence |
| --- | --- | --- |
| Scope | Link each work package to a requirement and a deliverable before starting. | WBS ID and acceptance test |
| Schedule | Estimate effort by package, record external dependencies and compare actual hours with estimates after each iteration. | Owner-maintained work log, pending setup |
| Capacity | Reserve the serial port for one reader. Schedule physical tests when a reference target and clear space are available. | Test setup and conditions |
| Cost | Record new expenditure separately from existing equipment and personal time. | [Cost analysis](10_Cost_Analysis.md) and private receipts |
| Risk | Review high priorities before each release and whenever the sensor or data format changes. | [Risk register](05_Risk_Register.md) |

No approved timebox, staffing allocation, procurement ceiling or milestone dates are recorded. Obtain these from the owner before committing to a schedule.

## Quality and communication

| When | Audience and channel | Required information |
| --- | --- | --- |
| Before work | Owner, private issue or task note | Need, scope, expected benefit, estimate and risk |
| During validation | Implementer, local test record | Revision, setup, result, limitations and reproduction steps |
| At release | Owner and authorized reviewers, private GitHub repository | Change summary, test links, deferred items and rollback instructions |
| On data loss or exposure | Owner, private communication | Stop affected writes or sharing, preserve evidence and assess recovery before resuming |

Use the existing unit suite for classification changes. Check CSV compatibility with temporary files, compare analytics with an independent calculation and test disconnected operation. Keep raw measurements and credentials out of release evidence. Review the staged diff separately from implementation to compensate for the lack of an independent reviewer.

## Change and release control

1. Record the request, affected requirement IDs and rationale in the [change log](07_Change_Log.md).
2. Assess threshold changes, historical comparability, migration needs, cost and risks. Obtain an explicit owner decision for scope, budget or data policy changes.
3. Work in an isolated revision. Back up private data before schema changes. Record failed checks as well as passes.
4. Release only the intended files. Compare the remote commit and file list with the local revision. Update the [validation report](08_Test_and_Validation_Report.md).
5. If a regression appears, revert the code change in a new commit. Verify schema compatibility before restarting capture. Restore data only from a validated private copy with owner authorization.
