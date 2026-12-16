# Risk Register

**Owner:** The individual project owner coordinates each response. The ratings below are proposed planning judgments, not observed failure rates. Review them with the owner at each release, after incidents and before changing hardware.

**Likelihood (L)** ranges from 1 (unlikely in ordinary use) through 2 (plausible) to 3 (expected under the stated conditions). **Impact (I)** ranges from 1 (minor inconvenience) through 2 (invalid session or analysis) to 3 (data loss, disclosure or unusable output). Priority equals L × I. Scores 1–2 are low, 3–4 medium and 6–9 high.

| ID | Risk and trigger | L | I | Priority | Existing control | Proposed response and verification |
| --- | --- | ---: | ---: | --- | --- | --- |
| R01 | A stationary foreground object becomes the baseline during startup | 3 | 2 | High 6 | Stability check and manual recalibration | Clear the field, repeat calibration and compare against a known target · T11 |
| R02 | A crash, full disk or manual edit damages the single CSV | 2 | 3 | High 6 | Append mode, per-row close and incomplete-line handling | Stop intake on write errors, preserve the original, test a private restore and reconcile rows · T13 |
| R03 | Real measurements or credentials enter source control | 2 | 3 | High 6 | Ignore rules and private repository | Inspect staged files before push. If exposed, restrict access, rotate affected credentials and assess history · T12 |
| R04 | Unverified sensor range leads to unsupported accuracy claims | 2 | 3 | High 6 | Configurable validity bounds and raw serial inspection | Obtain model specifications and repeat controlled measurements · T11 |
| R05 | Mixed calibration policies or uneven capture duration bias comparisons | 3 | 2 | High 6 | Dated filters and per-day denominators | Report coverage, flag policy changes and avoid interpreting samples as incidents · T09 |
| R06 | A second process locks COM4 or the USB cable disconnects | 2 | 2 | Medium 4 | Named event prevents duplicate readers, serial exceptions are handled | Close competing readers, reconnect and confirm recalibration and append behavior · T10 |
| R07 | Full-history loading increases browser memory or startup time | 2 | 2 | Medium 4 | Incremental polling and pixel caching | Benchmark agreed file sizes and zoom operations before selecting an index · T13 |
| R08 | A file is replaced or shortened while the browser retains an old offset | 2 | 2 | Medium 4 | Reader normally uses append-only storage | Stop capture before replacement, reopen the dashboard and reconcile the final count · T13 |
| R09 | Local clock changes make wall-clock timestamps ambiguous | 1 | 2 | Low 2 | Millisecond precision and local date grouping | Record timezone assumptions. Assess a compatible offset field before cross-zone use · T09 |

High priorities trigger a mitigation review before expanding use. Residual risk acceptance and review dates are **pending owner confirmation**. See the [test report](08_Test_and_Validation_Report.md) for the limits of present evidence.
