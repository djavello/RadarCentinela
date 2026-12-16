# Project Roadmap

**Current position:** Monitoring and analysis are available in the private Windows application. Physical validation remains open. The roadmap uses dependencies rather than invented calendar dates.

```mermaid
flowchart TD
 A[Serial acquisition] --> B[Persistent CSV and session control]
 B --> C[Live monitoring]
 C --> D[Calibration and detection limits]
 D --> E[Historical analysis]
 E --> F[Private software baseline]
 F --> G[Physical range investigation]
 F --> H[Scale and recovery tests]
 G --> I{Owner review}
 H --> I
 I --> J[Select next capability]
 classDef done fill:#123c32,color:#dcfff0,stroke:#309875
 classDef active fill:#483817,color:#fff4c8,stroke:#b68c32
 classDef pending fill:#24344a,color:#e4efff,stroke:#7893b5
 class A,B,C,D,E,F done
 class G active
 class H,I,J pending
```

Green indicates completed delivery, amber indicates partial validation and blue indicates pending work. Arrows express a logical sequence. The initial Git commit combines several earlier development steps.

| Milestone | Evidence or exit condition | Status |
| --- | --- | --- |
| M1 · Serial communication | Serial measurements received and parsed | Complete |
| M2 · Persistent history | Daily files consolidated and append behavior checked across restarts | Complete |
| M3 · Monitoring | Live state, recent distance and frequency charts available | Complete |
| M4 · Calibration | Stable background, configurable margin and manual retry implemented | Complete |
| M5 · Analytics and packaging | Filtered analysis, local startup instructions, tests and private source baseline | Complete |
| M6 · Range confidence | Compare known target positions with raw and accepted readings under documented conditions | In progress |
| M7 · Operational confidence | Agree capacity and recovery targets, execute T13 and review results | Pending |

## Candidate capabilities after review

| Candidate | Value | Dependency and decision |
| --- | --- | --- |
| Sensor profile and calibration history | Explain why readings were included or excluded across sessions | Confirm hardware model and approve a metadata retention policy. |
| Indexed historical queries | Reduce startup time for growing datasets | Measure T13 first. Preserve compatibility with the original CSV. |
| Angular scanning | Add direction to distance measurements | Separate scope decision, hardware design, cost approval and new data schema. No servo is included in the baseline. |

These are options for prioritization. No delivery commitment, budget or start date has been approved in the available evidence. See the [risk register](05_Risk_Register.md) and [cost analysis](10_Cost_Analysis.md).
