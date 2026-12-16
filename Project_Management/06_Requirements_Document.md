# Requirements Document

See the [engineering diagrams and traceability matrix](../Technical_Documentation/Diagrams/README.md) for implementation details and outstanding physical checks.

## Business and data definitions

The operator needs to distinguish foreground readings from the fixed background and review how recorded distances and alerts vary over time. The unit of analysis is **one stored measurement**. Repeated observations of one object can produce many rows. The source does not identify unique objects or exposure time.

| Field | Meaning | Rule for analysis |
| --- | --- | --- |
| `timestamp` | Local PC time with millisecond precision | Use the stored calendar date and hour. No timezone offset is stored. |
| `distancia_cm` | Numeric distance in centimeters | Calculate minimum, arithmetic mean and maximum over selected rows. |
| `estado` | Stored NORMAL or ALERTA classification | Count the recorded label. Do not reclassify old rows using the latest background. |

An alert share equals alert rows divided by all selected rows, multiplied by 100. The daily trend uses a fresh denominator for each day. A day with measurements and zero alerts yields 0%. A day without measurements has no percentage. Earlier records can reflect different detection policies.

## Traceability matrix

D1–D5 refer to the [WBS](03_Work_Breakdown_Structure.md). Test IDs refer to the [validation report](08_Test_and_Validation_Report.md). Each row gives a testable criterion. Verification status is maintained in the report.

| ID | Functional requirement | Acceptance criterion | Deliverable | Tests |
| --- | --- | --- | --- | --- |
| FR01 | Acquire serial readings | Reassemble a split line and reject malformed, nonfinite or unknown-state input. | D1 | T01 |
| FR02 | Establish a background | During five seconds collect at least ten valid samples. Require at least 90% within ±3 cm of the median and a usable detection range. Persist no calibration rows. | D1 | T02, T03, T05 |
| FR03 | Classify foreground readings | Within 2–400 cm accept values ≤ median − 10 cm. A 290 cm background accepts 280 and excludes 280.01. A valid 50 cm value is ALERTA and 50.01 is NORMAL. | D1 | T03, T04 |
| FR04 | Recover from calibration failure | Remain paused after failure. A manual request starts a fresh sample window and discards the prior baseline. | D1 | T02, T05, T11 |
| FR05 | Preserve detections | Append each accepted row to one permanent CSV. Keep one header, earlier rows and local timestamps through restarts. | D2 | T05, T06, T10 |
| FR06 | Monitor current status | Distinguish stopped, calibrating, failed, active and out-of-range states independently of CSV additions. Remove the marker and show 0.00 cm for out-of-range readings. | D3 | T08 |
| FR07 | Review recent activity | Display a fixed-axis marker, 50 cm boundary, 10-second scatter, 60 one-second frequency bins, daily counts and date-filtered history. | D3 | T08 |
| FR08 | Filter historical indicators | Apply today, yesterday, last 7 or 30 calendar days including today, full history or inclusive custom dates to all seven indicators and six charts. | D4 | T09 |
| FR09 | Compare activity and distribution | Split hourly and Monday-to-Sunday counts by state. Distance bins are ≤50, >50 through 150 inclusive, and >150 cm. Each partition sums to the selected count. | D4 | T09 |
| FR10 | Explore trends and patterns | Use daily percentages, zoomable timestamped scatter and weekday/hour bubbles whose area is proportional to alert count. Provide chart details on hover. | D4 | T09 |

| ID | Technical or nonfunctional requirement | Acceptance criterion | Deliverable | Tests |
| --- | --- | --- | --- | --- |
| TR01 | Windows serial integration | Use PySerial 3.5, COM4 at 9600 baud by default and a single active reader. Stop releases the port. | D1 | T01, T10 |
| TR02 | Local service and incremental transfer | Bind to 127.0.0.1:8765. Serve both views and read from the last complete byte offset without consuming a partial row. | D3 | T06, T07 |
| NF01 | Refresh and independence | Schedule polls every 200 ms without page reload. Tab changes do not start or stop capture. History remains accessible with the reader stopped. | D3, D4 | T08, T09, T13 |
| NF02 | Data integrity and privacy | Exclude local measurements, backups and secrets from the release. Publish only approved files to the private repository. | D5 | T12 |
| NF03 | Recoverability and capacity | Reconcile restored rows and measure startup, memory and refresh behavior at owner-approved volumes. Targets pending. | D2, D4 | T13 |
| NF04 | Physical validity | Compare reference distances against raw and accepted measurements. The owner must confirm the model, conditions and error tolerance before acceptance. | D1 | T11 |

The 200 ms interval describes scheduling. It does not establish a maximum end-to-end latency. Physical accuracy and capacity targets remain outside the verified software baseline.
