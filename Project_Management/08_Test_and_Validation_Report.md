# Test and Validation Report

**Scope:** Windows software baseline `e496a16`. The documentation review used Python 3.14.10 and PySerial 3.5. It did not start serial capture or modify historical measurements.

## Evidence levels

- **Pass** means the named check ran during this review. T01, T06 and T07 were ad hoc checks using temporary inputs. T02–T05 are committed automated tests.
- **Historical / partial** identifies observations recorded during earlier development or code inspection. These are not certified end-to-end results for the current revision.
- **Pending** identifies a proposed procedure with no acceptance result.

## Verification matrix

| ID | Requirement | Procedure and expected outcome | Evidence and result |
| --- | --- | --- | --- |
| T01 | FR01, TR01 | Feed the parser a split frame, malformed text, a nonfinite value, an unknown state and a valid final frame. | **Pass, mocked input.** Reassembled 15 cm and accepted 48 cm. Three rejected frames returned the invalid marker. This does not exercise a physical port. |
| T02 | FR02, FR04 | Run `test_fallo` with no samples, nine samples, an unstable series and a background too near. | **Pass.** All cases entered ERROR and suppressed the next reading. |
| T03 | FR02, FR03 | Run `test_fondo`. Check median, 50 and 50.01 cm, invalid inputs and cleared output. | **Pass.** Median 300 cm, correct state transition and 0 cm outside range. |
| T04 | FR03 | Run `test_margen_inclusivo` with 290 cm background. | **Pass.** Accepted 280, 100.01, 150 and 200 cm among others. Rejected 280.01 cm and out-of-bounds readings. |
| T05 | FR02, FR04, FR05 | Run `test_registro` using a temporary CSV and mocked recalibration. | **Pass.** Only 50 cm ALERTA and 60 cm NORMAL were written. New background was 200 cm. This verifies reset from active mode, not the full browser retry after failure. |
| T06 | FR05, TR02 | Start with a missing file, append two rows separately, then split the next row before its newline. Read from each previous offset. | **Pass.** Missing file returned zero rows. The offset stayed unchanged on the fragment. Completion returned one new row and the next read returned none. A read-only check on the local CSV also reached EOF without replay. |
| T07 | TR02 | Serve a temporary three-row file through the application handler on an ephemeral loopback port. Request `/`, `/analisis.js` and `/datos?0`. | **Pass.** All returned HTTP 200 with content. The data response contained three rows. The production port is verified by source inspection. |
| T08 | FR06, FR07, NF01 | Observe calibration, background rejection, current state, recent charts and stopped display. | **Historical / partial.** Earlier live checks observed calibration, normal, alert and out-of-range states. Stopped history was displayed. Window lengths and polling are confirmed in [dashboard.html](../dashboard.html). Repeat a full transition sequence after interface changes. |
| T09 | FR08, FR09, FR10, NF01 | Compare all seven indicators with independent calculations for six filters. Inspect chart controls and a period without data. | **Historical / partial.** Earlier Chrome checks reconciled all seven indicators, exercised six tooltips and zoom controls, and observed automatic refresh using two batches of existing records. Empty periods showed zero counts and undefined rates. Exact chart coordinates, bubble areas and all partition totals still need independent assertions. |
| T10 | FR05, TR01 | Check migration, duplicate start, graceful stop, port release and restart across a date boundary. | **Historical / partial.** Earlier Windows checks preserved the source prefix and released COM4. Repeat with a disposable copy, including interrupted migration and unexpected disconnect. |
| T11 | FR04, NF04 | Clear the field, calibrate, introduce reference targets below and above 100 cm, compare raw frames with accepted rows, then force a failure and retry in the UI. | **In progress.** Prior raw output exceeded 100 cm. No controlled reference-target accuracy result or complete failure-to-retry browser evidence is available. |
| T12 | NF02 | Compare tracked files against the release scope, review exclusions and confirm private visibility. | **Pass for software baseline.** Local and remote revision matched. Ten files were tracked, with no private CSV. For this release verify the README and ten Markdown files against the published tree. |
| T13 | NF01, NF03 | Restore a private copy, compare counts and content, then measure startup, memory, zoom and refresh under agreed data volumes. | **Pending.** Owner must define representative volumes, duration, recovery and performance thresholds. |

## Repeatable checks

From the repository root on Windows, install the [requirements](../requirements.txt) and run the committed tests.

```powershell
py -3.14 -m unittest -v test_calibracion
git ls-files
git check-ignore Datos/RadarCentinela.csv .env
```

The review observed **four passing tests out of four** in [test_calibracion.py](../test_calibracion.py). Temporary inputs are isolated test fixtures. They are not field measurements. For browser verification, start the dashboard with the reader stopped, reconcile a selected date against local source rows, switch tabs and check an empty interval. Keep any evidence containing measurements private.

## Acceptance recommendation

The demonstrated behavior supports continued local monitoring and exploratory analysis. Do not sign off on distance accuracy, guaranteed latency, recovery objectives or large-scale capacity until the relevant pending checks have agreed criteria and recorded outcomes. See the [traceability matrix](06_Requirements_Document.md).
