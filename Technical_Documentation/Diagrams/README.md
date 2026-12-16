# RadarCentinela engineering diagrams

[Project overview](../../README.md) · [Requirements](../../Project_Management/06_Requirements_Document.md) · [Validation evidence](../../Project_Management/08_Test_and_Validation_Report.md)

These views describe the PC implementation at [d5bb361](https://github.com/djavello/RadarCentinela/commit/d5bb361c263eb43315b4d4c0ef5944687d6309dd) and the separately inspected local sketch. They describe the current fixed-axis system. Angular scanning and an LCD are outside this baseline. See the [roadmap](../../Project_Management/04_Project_Roadmap.md) for proposed changes.

## Traceability

| View | Delivery area | Requirements | Verification |
| --- | --- | --- | --- |
| 01–02 | System and software boundaries | TR01, TR02, NF02 | T01, T07, T12 |
| 03–05 | Acquisition, persistence and polling | FR01–FR06, NF01 | T01–T08, T10 |
| 06–07 | Calibration and electronics | FR02–FR04, NF04 | T02–T05, T11 pending physical acceptance |
| 08 | CSV contract | FR05, TR02 | T05, T06, T10 |
| 09 | Monitoring and analytics | FR06–FR10, NF01 | T08, T09, T13 |

## 01 · System Architecture Diagram

[SVG](01_system_architecture.svg) · [PNG](01_system_architecture.png) · [Mermaid](01_system_architecture.mmd)

[![System Architecture Diagram](01_system_architecture.png)](01_system_architecture.svg)

The Windows host runs the reader and the local HTTP server independently. The USB connection carries distance frames. GitHub stores source and documentation. No capture data is sent to GitHub by the application.

## 02 · Software Architecture Diagram

[SVG](02_software_architecture.svg) · [PNG](02_software_architecture.png) · [Mermaid](02_software_architecture.mmd)

[![Software Architecture Diagram](02_software_architecture.png)](02_software_architecture.svg)

[leer_arduino.py](../../leer_arduino.py) owns the serial port and the Windows stop event. It uses [calibracion.py](../../calibracion.py) for classification and shared state. [dashboard.py](../../dashboard.py) serves the two browser assets and handles read and recalibration requests. The diagram follows data flow. The reader calls the CSV writer only when the classifier returns a detection.

## 03 · Program Flowchart

[SVG](03_program_flow.svg) · [PNG](03_program_flow.png) · [Mermaid](03_program_flow.mmd)

[![Program Flowchart](03_program_flow.png)](03_program_flow.svg)

The reader guards against duplicate instances and checks for legacy files before opening COM4. Stop requests are checked on every read loop, including during calibration and error recovery. A manual retry clears the input buffer and starts a new five-second window. The Windows event and serial handle are released on exit.

ALERT is the English display label for the stored token `ALERTA`. Python validates the input token, then recomputes the class from the numeric value. OUT OF RANGE clears the marker and displays 0.00 cm. A short timeout can retain the last reading for less than one second.

## 04 · Data Pipeline Diagram

[SVG](04_data_pipeline.svg) · [PNG](04_data_pipeline.png) · [Mermaid](04_data_pipeline.mmd)

[![Data Pipeline Diagram](04_data_pipeline.png)](04_data_pipeline.svg)

The sketch checks the pulse duration, converts it to centimeters and sends valid readings to two decimal places. The reader holds incomplete frames and rejects malformed values. Calibration and rejected samples may change the display without changing the file. Each accepted sample is one measurement. Repeated readings do not establish a count of unique objects.

## 05 · UML Sequence Diagram

[SVG](05_uml_sequence.svg) · [PNG](05_uml_sequence.png) · [Mermaid](05_uml_sequence.mmd)

[![UML Sequence Diagram](05_uml_sequence.png)](05_uml_sequence.svg)

The two loops run independently. Sequence numbers identify messages within the drawing and do not imply a single shared clock. The sketch waits 200 ms after each cycle. The browser schedules its own 200 ms poll and skips overlapping requests. Neither interval guarantees end-to-end latency.

The calibration participant represents the reader's Python object and the associated shared-memory functions. A stale heartbeat of two seconds or more yields a stopped status. Recalibration is accepted only in the active or error state.

## 06 · Calibration Algorithm Flowchart

[SVG](06_calibration_algorithm.svg) · [PNG](06_calibration_algorithm.png) · [Mermaid](06_calibration_algorithm.mmd)

[![Calibration Algorithm Flowchart](06_calibration_algorithm.png)](06_calibration_algorithm.svg)

Time is measured with a monotonic clock. The median is computed from finite samples between 2 and 400 cm. At least ten are required. At least 90% must fall within ±3 cm of the median. A stable object left in view can itself become the background.

The upper bound is the median minus 10 cm, rounded to six decimal places. At a 290 cm background, 280 cm is accepted and 280.01 cm is rejected. Both are test cases in [test_calibracion.py](../../test_calibracion.py), not field observations.

## 07 · Electronic Circuit Diagram

[Editable SVG](07_electronic_circuit.svg) · [PNG](07_electronic_circuit.png)

[![Electronic Circuit Diagram — partial, pending wiring verification](07_electronic_circuit.png)](07_electronic_circuit.svg)

**Evidence boundary.** The project owner identified the HC-SR04 and listed the alarm components. The local sketch `RadarSentinela.ino` was inspected separately from the repository. Its pin declarations and control logic support the signal roles below. The installed binary and physical breadboard were not inspected. This is a partial schematic, not a construction drawing.

| Signal | Sketch evidence | Physical verification |
| --- | --- | --- |
| D10 → TRIG | Output, low for 2 µs then high for 10 µs | Jumper placement pending |
| ECHO → D11 | Input, high pulse timeout of 30,000 µs. Distance equals duration in µs divided by 58. | Jumper placement pending |
| D13 alarm | Output initialized low. High for a valid raw distance ≤ 50 cm, low otherwise. | Downstream circuit pending |
| HC-SR04 supply and breadboard | Owner lists a 5 V supply and common ground | Supply origin, rail continuity and return paths pending |
| 2N2222, 1N4007, resistors, red LED and active buzzer | Components identified in the project description | Package lead order, diode and load polarity, resistor count and values, connections and ratings pending |

The schematic uses amber open terminals for unresolved connections. The resistor symbol represents a component type, not a verified quantity. The 2N2222 symbol names functional terminals rather than a physical lead order. The sketch does not establish the alarm driver's topology. No inferred paths are drawn.

**Important distinction.** D13 operates on raw valid readings even while Python is calibrating. The host independently applies the foreground rule before saving a row. Confirm the installed sketch, provide an annotated breadboard layout and check component markings before treating this as an as-built schematic.

## 08 · Data Model Diagram

[SVG](08_data_model.svg) · [PNG](08_data_model.png) · [Mermaid](08_data_model.mmd)

[![Data Model Diagram](08_data_model.png)](08_data_model.svg)

The CSV is a single ordered set of fields. It has one header and no declared primary key. The time field alone is not guaranteed unique.

| Position | Header | Logical type and units | Current write rule |
| --- | --- | --- | --- |
| 1 | `timestamp` | Local datetime text, millisecond precision | `YYYY-MM-DD HH:mm:ss.SSS`, no time zone offset |
| 2 | `distancia_cm` | Finite floating-point value in centimeters | 2 through 400 inclusive and at most the calibrated maximum |
| 3 | `estado` | Text enumeration | `ALERTA` at or below 50 cm, otherwise `NORMAL` |

The server skips incomplete lines until terminated. It parses historical dates, finite distances and recognized tokens without reapplying the latest calibration. Older policies may have admitted different distances. Epoch time, background, calibration status, stopped status and OUT OF RANGE are not CSV columns or additional row types.

## 09 · Dashboard Architecture Diagram

[SVG](09_dashboard_architecture.svg) · [PNG](09_dashboard_architecture.png) · [Mermaid](09_dashboard_architecture.mmd)

[![Dashboard Architecture Diagram](09_dashboard_architecture.png)](09_dashboard_architecture.svg)

[dashboard.html](../../dashboard.html) opens Monitoring by default. It maintains the history, local-day counts and current sensor state. [analisis.js](../../analisis.js) uses the shared rows and applies a separate date filter, including both endpoints. A tab switch does not send a capture command.

The seven indicators are total, normal count, alert count, alert share, minimum, mean and maximum distance. Distance bins are ≤50, >50 through 150, and >150 cm. Daily alert percentages use each day's own denominator. Missing days break the trend. Bubble area encodes alert count. The reader can be stopped while the server continues to serve history.

## Editing and export

Edit the eight Mermaid sources with a Mermaid-compatible editor. Exports use Mermaid 11.12.2, native SVG labels, a dark background and a title band. The circuit is a hand-authored SVG with editable electrical symbols. PNGs are rasterized from the SVGs with a 4,096-pixel long edge. None of these rendering tools are runtime dependencies.

Update the corresponding source, SVG and PNG together. Recheck signal assignments when firmware changes. Record any hardware evidence under [open decision D-01](../../Project_Management/07_Change_Log.md) and [risk R04](../../Project_Management/05_Risk_Register.md).
