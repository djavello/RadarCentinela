# Change Log

**Record basis:** Git records a single initial software commit, [e496a16](https://github.com/djavello/RadarCentinela/commit/e496a169d35b38b02c65333dcb545aa67f9f5c1b). The entries below reconstruct the decision sequence from the project development record and current implementation. They are not separate Git releases. Individual decision dates and formal approval records are unavailable.

| ID | Change and rationale | Consequence and evidence | State |
| --- | --- | --- | --- |
| C01 | Start with serial output to verify the Arduino interface before storage | Isolate connection and parsing issues · FR01, T01 | Complete |
| C02 | Replace daily files with one append-only CSV | Preserve legacy data and simplify session history. Migration checks exact row tuples · FR05, T10 | Complete |
| C03 | Add a local dashboard that reads from a byte offset | Retain earlier rows without rereading the file every poll · TR02, T06 | Complete |
| C04 | Separate the live status channel from detection storage | Allow calibration, failure and out-of-range updates without creating false observations · FR02, FR06, T05, T08 | Complete |
| C05 | Adjust the foreground margin from 15 to 20 and finally 10 cm. Make the upper bound inclusive. | Accept nearer-background objects while keeping the inclusive 50 cm alert threshold. Historical rows retain their recorded labels · FR03, T04 | Complete |
| C06 | Add the fixed-axis marker, recent scatter, frequency bars and dated history | Avoid implying angular data and retain empty intervals · FR07, T08 | Complete |
| C07 | Add a separate analysis tab with a shared incremental feed | Preserve the default monitoring workflow and reconcile historical measures · FR08–FR10, T09 | Complete |
| C08 | Publish a private software baseline with dependency and exclusion rules | Keep raw measurements outside version control · NF02, T12 | Complete |
| C09 | Add the management documents and README index | Documentation-only scope. The containing Git revision identifies this change · D5, T12 | Complete |

## Open decisions

| Item | Evidence required | Decision owner |
| --- | --- | --- |
| D-01 · Physical range and tolerances | Model, wiring reference, target positions and acceptable error | Project owner |
| D-02 · Retention and recovery | Private backup location, retention period, acceptable loss and recovery time | Project owner |
| D-03 · Budget and next scope | Receipts, effort records, currency, capacity and priority of candidate features | Project owner |

For future entries record the request, rationale, decision owner, affected IDs, verification, revision and actual decision date when available. Follow the [change process](02_Project_Management_Plan.md).
