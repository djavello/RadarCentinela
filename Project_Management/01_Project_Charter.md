# Project Charter

**RadarCentinela · Individual technology project · Software baseline [e496a16](https://github.com/djavello/RadarCentinela/commit/e496a169d35b38b02c65333dcb545aa67f9f5c1b)**

This retrospective charter describes the delivered system and proposes criteria for closing the remaining work. Formal approval, funding and target dates await owner confirmation.

## Business need

An operator watching a serial terminal must interpret each reading and has little context after a session ends. A persistent local record allows the operator to answer three questions.

| Decision | Evidence needed | Limitation |
| --- | --- | --- |
| Is an object inside the configured alert zone now? | Current valid distance, state and calibration status | A fixed sensor provides no bearing. |
| When do alerts occur most often? | Hourly and weekday counts alongside daily alert shares | Longer recording sessions can produce more samples. |
| Can a previous session be reviewed without hardware? | Local history with date and time filters | Missing rows cannot establish that the area was clear. |

## Objectives and success criteria

| Objective | Deliverable | Acceptance evidence |
| --- | --- | --- |
| Separate foreground readings from a stable background | D1 Acquisition and classification | T01–T05 demonstrate parsing, calibration and boundary rules. Physical accuracy remains open under T11. |
| Retain usable history across sessions | D2 Local storage | T06 verifies append and incremental reads. T10 covers operational recovery checks. |
| Give the operator a live view and a review workflow | D3 Monitoring and D4 Analysis | T07–T09 cover local delivery, navigation and reconciliation with source rows. |
| Make the project reviewable without disclosing measurements | D5 Controlled release | T12 checks documentation, tests and the published file set. |

## Scope and constraints

**Included:** Windows host software, serial input from a preprogrammed Mega 2560, fixed-axis display, foreground detection, local CSV retention, browser analytics, tests and private source control.

**Excluded:** Arduino firmware development, wiring certification, angular tracking, cloud hosting and automated responses to alerts. The package makes no guarantee of physical accuracy or uninterrupted availability.

The Windows host, serial port and local filesystem are dependencies. The sensor model, validated physical range, cash budget, available effort and deployment environment beyond the tested workstation require owner confirmation.

## Accountability and closure

The project owner sets priorities, approves spending and accepts residual risks. In this individual project the same person can implement and review changes. The [management plan](02_Project_Management_Plan.md) separates these activities through evidence and checklists. Software delivery is complete at the cited baseline. Close physical validation only after the owner approves measurement tolerances and reviews the [validation report](08_Test_and_Validation_Report.md).
