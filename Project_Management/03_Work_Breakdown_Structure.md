# Work Breakdown Structure (WBS)

The hierarchy decomposes the product into deliverables and reviewable work packages. **Complete** means evidence exists for the stated output. **In progress** means partial evidence exists. **Pending** means further work or an owner decision is required.

| WBS | Phase / work package | Output and completion check | Status |
| --- | --- | --- | --- |
| **1** | **D1 · Acquisition and classification** | **Serial reader and calibration logic** | **Complete** |
| 1.1 | Define the serial interface and parse frames | [Reader](../leer_arduino.py) handles valid and malformed input · T01 | Complete |
| 1.2 | Evaluate the background | [Calibration](../calibracion.py) accepts a stable median and rejects failed calibration · T02, T03 | Complete |
| 1.3 | Apply range and alert rules | Inclusive distance boundaries and manual recalibration · T04, T05 | Complete |
| **2** | **D2 · Local storage** | **Persistent detection history** | **Complete** |
| 2.1 | Define schema and append readings | One header, local timestamps, preserved rows · T05, T06 | Complete |
| 2.2 | Consolidate legacy files and manage sessions | Migration and stop/restart workflow · T10 | Complete |
| **3** | **D3 · Monitoring** | **Local browser interface** | **Complete** |
| 3.1 | Serve assets and incremental data | [Local service](../dashboard.py) returns complete records · T06, T07 | Complete |
| 3.2 | Present live state and recent activity | [Monitoring view](../dashboard.html) distinguishes capture states and history · T08 | Complete |
| **4** | **D4 · Analysis** | **Interactive historical review** | **Complete** |
| 4.1 | Define measures and filter semantics | Seven indicators reconcile to the selected rows · T09 | Complete |
| 4.2 | Build six charts and independent navigation | [Analysis module](../analisis.js) supports tooltips, zoom and incremental updates · T09 | Complete |
| **5** | **D5 · Controlled release** | **Private source and supporting documentation** | **Complete** |
| 5.1 | Package code, tests and dependency manifest | Clean-copy test and file exclusions · T12 | Complete |
| 5.2 | Document management and validation | Ten linked documents with requirement and test references · T12 | Complete |
| **6** | **Further assurance** | **Evidence for wider use** | **In progress** |
| 6.1 | Investigate physical distance behavior | Raw readings reviewed, reference-target comparison outstanding · T11 | In progress |
| 6.2 | Exercise large histories and restore procedures | Resource measurements and recovery evidence · T13 | Pending |
| 6.3 | Confirm resources, budget and acceptance | Owner decisions recorded against open items | Pending |

The [requirements matrix](06_Requirements_Document.md) defines acceptance criteria. The [test report](08_Test_and_Validation_Report.md) distinguishes executed checks from proposed validation.
