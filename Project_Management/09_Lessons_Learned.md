# Lessons Learned

These observations connect implementation choices to follow-up actions. They distinguish demonstrated fixes from plausible explanations that still need testing.

| Observation | Response and lesson | Follow-up |
| --- | --- | --- |
| The live view must change even when no row qualifies for storage. | The reader publishes status through shared memory. A dashboard derived only from the last stored reading could display a stale detection. | Test loss of the reader heartbeat and recovery during calibration · T08 |
| A stable object can become the reference background. | The median reduces sensitivity to outliers. It cannot establish that the field was clear. A manual reset gives the operator a recovery path. | Record a known-target comparison before attributing missed objects to a software cutoff · R01, T11 |
| The original question about readings beyond 100 cm involved several possible failure points. | Raw serial inspection found longer readings. Boundary tests accepted distances above 100 cm. Neither proves physical accuracy at a known target position. | Compare raw, classified and displayed values in the same controlled trial · R04 |
| File writes and browser polling occur independently. | Keeping the offset at the start of an incomplete line avoids losing the rest of the record. | Add a committed regression test for interrupted writes and file replacement · R08, T06 |
| Changing the foreground margin changes which readings enter the dataset. | The historical population can change even if underlying activity stays constant. A daily alert percentage must be interpreted with its sample count. | Consider a separate calibration record keyed by session after privacy review · R05 |
| Multiple readings can describe one object. | A high bar means many recorded samples. It cannot establish unique visits or duration without an event definition. | Agree an event-separation rule before adding incident metrics · FR09 |
| A browser can render multiple batches before a test captures the first count. | The earlier incremental test waited for the first visible count before releasing the next batch. This made the state transition observable. | Preserve synchronization in future browser tests instead of relying on a fixed delay · T09 |
| One initial commit captured many design changes. | A retrospective decision log can explain the current rules but cannot reconstruct approval dates or individual revisions reliably. | Use smaller commits linked to requirements and tests for subsequent work · D5 |

## Next review

Prioritize reference-target validation and a private restore exercise. Record the test conditions, observed result and the decision each result supports in the [test report](08_Test_and_Validation_Report.md). Reassess the [risk register](05_Risk_Register.md) after those checks.
