# Cost Analysis

**Budget status:** Unconfirmed. The repository establishes which resources the application uses. It does not contain invoices, labor logs, contract prices or an approved spending limit. No monetary total can be substantiated. An unknown cost must remain unfilled rather than being treated as zero.

## Cost breakdown

| Cost ID | Resource and work package | Cost basis | Evidence required from owner |
| --- | --- | --- | --- |
| C-H1 | Arduino Mega 2560 · D1 | Purchased units × actual unit price or separately disclosed reuse | Receipt, acquisition status and currency |
| C-H2 | Fixed distance sensor · D1 | Confirmed model and units × unit price | Model, supplier and receipt |
| C-H3 | USB data cable and any verified interconnects · D1 | Actual purchased items only | Inventory and receipts. Wiring details are unconfirmed. |
| C-H4 | Windows workstation · D1–D5 | Incremental purchase or agreed allocation of existing equipment | Ownership, attributable share and allocation period |
| C-S1 | Windows, Python, PySerial, browser, Git and GitHub CLI · D1–D5 | Actual incremental licensing or support charges, if any | Existing entitlements and attributable invoices |
| C-S2 | Private GitHub hosting · D5 | Attributable subscription charge × billing periods | Account plan and incremental charge |
| C-O1 | Power, local storage and private backups · D2–D4 | Measured usage × tariff plus attributable storage charges | Consumption, retention horizon and rate |
| C-L1 | Planning, requirements, development, analysis, testing and documentation · D1–D5 | Logged hours per WBS package × agreed rate | Time records and valuation policy for owner effort |
| C-R1 | Contingency for approved risks | Owner-approved reserve linked to specific risk responses | Exposure estimates and approval. No percentage assumed. |

The hosted service runs on the local PC. No separate cloud compute service appears in the implementation. Prospective servo hardware, replacement sensors and storage redesign are outside the current cost baseline.

## Budget model

Maintain separate views for cash spending and the economic value of personal effort. Use one confirmed reporting currency and record the conversion method for foreign purchases.

| Measure | Calculation | Decision supported |
| --- | --- | --- |
| Attributable cash spend | Paid project purchases + paid operating charges + paid labor | Reconcile spending against receipts. |
| Forecast cash at completion | Cash spent + unpaid commitments + estimated remaining uncommitted expenses | Estimate remaining funding without double counting commitments. |
| Proposed funding requirement | Forecast cash at completion + approved unused contingency | Decide whether optional work is affordable. |
| Forecast variance | Approved cash budget − forecast cash at completion | A negative value indicates a projected overrun. |
| Economic resource cost | Attributable cash spend + valued unpaid effort + allocated reuse costs excluded from cash spend | Explain resource use without counting the same equipment or hours twice. |

## Owner confirmation and control

1. Confirm currency, tax treatment, budget ceiling, reporting period and whether reused equipment should be allocated.
2. Reconcile a private ledger containing cost ID, WBS package, actual transaction date, quantity, rate, currency, status and receipt reference.
3. Review variance when approving changes. Use the [risk register](05_Risk_Register.md) to justify any reserve rather than assigning a default percentage.
4. Publish only approved aggregates. Keep receipts, payment details and personal account information outside Git.

Until these inputs are available, budget adherence, savings and return on investment remain undetermined.
