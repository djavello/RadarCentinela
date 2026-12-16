# RadarCentinela

Aplicación local para Windows que recibe distancias de un Arduino Mega 2560, filtra el fondo y presenta las detecciones en un panel de monitoreo y otro de análisis. El sensor mide sobre un eje fijo. La posición del punto representa distancia, sin información angular.

## Technical Architecture

[Open the engineering gallery and traceability matrix](Technical_Documentation/Diagrams/README.md) · [Requirements](Project_Management/06_Requirements_Document.md) · [Validation report](Project_Management/08_Test_and_Validation_Report.md)

[![RadarCentinela system architecture](Technical_Documentation/Diagrams/01_system_architecture.png)](Technical_Documentation/Diagrams/01_system_architecture.svg)

| Engineering view | Files |
| --- | --- |
| 01 · System Architecture Diagram | [SVG](Technical_Documentation/Diagrams/01_system_architecture.svg) · [PNG](Technical_Documentation/Diagrams/01_system_architecture.png) · [Mermaid](Technical_Documentation/Diagrams/01_system_architecture.mmd) |
| 02 · Software Architecture Diagram | [SVG](Technical_Documentation/Diagrams/02_software_architecture.svg) · [PNG](Technical_Documentation/Diagrams/02_software_architecture.png) · [Mermaid](Technical_Documentation/Diagrams/02_software_architecture.mmd) |
| 03 · Program Flowchart | [SVG](Technical_Documentation/Diagrams/03_program_flow.svg) · [PNG](Technical_Documentation/Diagrams/03_program_flow.png) · [Mermaid](Technical_Documentation/Diagrams/03_program_flow.mmd) |
| 04 · Data Pipeline Diagram | [SVG](Technical_Documentation/Diagrams/04_data_pipeline.svg) · [PNG](Technical_Documentation/Diagrams/04_data_pipeline.png) · [Mermaid](Technical_Documentation/Diagrams/04_data_pipeline.mmd) |
| 05 · UML Sequence Diagram | [SVG](Technical_Documentation/Diagrams/05_uml_sequence.svg) · [PNG](Technical_Documentation/Diagrams/05_uml_sequence.png) · [Mermaid](Technical_Documentation/Diagrams/05_uml_sequence.mmd) |
| 06 · Calibration Algorithm Flowchart | [SVG](Technical_Documentation/Diagrams/06_calibration_algorithm.svg) · [PNG](Technical_Documentation/Diagrams/06_calibration_algorithm.png) · [Mermaid](Technical_Documentation/Diagrams/06_calibration_algorithm.mmd) |
| 07 · Electronic Circuit Diagram (partial) | [Editable SVG](Technical_Documentation/Diagrams/07_electronic_circuit.svg) · [PNG](Technical_Documentation/Diagrams/07_electronic_circuit.png) |
| 08 · Data Model Diagram | [SVG](Technical_Documentation/Diagrams/08_data_model.svg) · [PNG](Technical_Documentation/Diagrams/08_data_model.png) · [Mermaid](Technical_Documentation/Diagrams/08_data_model.mmd) |
| 09 · Dashboard Architecture Diagram | [SVG](Technical_Documentation/Diagrams/09_dashboard_architecture.svg) · [PNG](Technical_Documentation/Diagrams/09_dashboard_architecture.png) · [Mermaid](Technical_Documentation/Diagrams/09_dashboard_architecture.mmd) |

The gallery includes all nine images. The circuit identifies firmware signal assignments and owner-reported components. The alarm wiring, resistor values and breadboard rail connections remain unverified.

## Project Management

The [project documentation](Project_Management/) is written in English. For a review of the delivered system, follow a requirement from the traceability matrix to its WBS deliverable and test results.

| Document | Review focus |
| --- | --- |
| [01 · Project Charter](Project_Management/01_Project_Charter.md) | Business need, scope and success criteria |
| [02 · Project Management Plan](Project_Management/02_Project_Management_Plan.md) | Planning, resources, quality, communication and change control |
| [03 · Work Breakdown Structure](Project_Management/03_Work_Breakdown_Structure.md) | Work packages, deliverables and status |
| [04 · Project Roadmap](Project_Management/04_Project_Roadmap.md) | Milestones, dependencies and future options |
| [05 · Risk Register](Project_Management/05_Risk_Register.md) | Exposure, mitigation and verification |
| [06 · Requirements Document](Project_Management/06_Requirements_Document.md) | Business rules, acceptance criteria and traceability |
| [07 · Change Log](Project_Management/07_Change_Log.md) | Technical decisions and open questions |
| [08 · Test and Validation Report](Project_Management/08_Test_and_Validation_Report.md) | Executed checks, historical evidence and pending tests |
| [09 · Lessons Learned](Project_Management/09_Lessons_Learned.md) | Observations and improvement actions |
| [10 · Cost Analysis](Project_Management/10_Cost_Analysis.md) | Budget structure and owner inputs |

## Hardware y comunicación

| Componente | Función |
| --- | --- |
| Arduino Mega 2560 | Envía una medición por línea a través del puerto serie. |
| Sensor ultrasónico HC-SR04 | Modelo indicado por el propietario para medir la distancia frontal. |
| Cable USB de datos | Conecta el Arduino al equipo Windows. |

El repositorio contiene el software del PC. El Arduino debe estar programado previamente. El esquema parcial documenta las señales del sketch local. El cableado físico está pendiente de verificación. El lector espera dos campos separados por coma, `distancia_cm,estado`, con punto decimal, estado `NORMAL` o `ALERTA` y fin de línea. Los valores iniciales son **COM4 y 9600 baudios**.

## Instalación en Windows

Se ha probado con Python 3.14, el lanzador de Python para Windows (`py`), Git y Chrome. Para clonar el repositorio privado necesitas acceso a él. Desde PowerShell ejecuta los siguientes comandos.

```powershell
git clone https://github.com/djavello/RadarCentinela.git
Set-Location RadarCentinela
py -3.14 -m pip install -r requirements.txt
py -3.14 -m unittest test_calibracion
```

PySerial es la única dependencia externa de Python. El cliente usa HTML, CSS, JavaScript y Canvas sin dependencias de red. El lector emplea eventos y memoria compartida de Windows.

## Uso

1. Ejecuta `py -3.14 dashboard.py` o abre **ABRIR DASHBOARD.cmd**. Mantén abierta la consola del servidor. La aplicación se abre en [127.0.0.1:8765](http://127.0.0.1:8765/).
2. Para capturar mediciones, conecta el Arduino y cierra cualquier monitor serie que esté usando COM4. Desde otra consola en la carpeta del proyecto ejecuta `py -3.14 leer_arduino.py`.
3. Deja libre el campo de detección durante los primeros cinco segundos. Si la calibración falla, consulta el aviso y pulsa **CALIBRAR RADAR** para repetirla.
4. Para detener la captura, usa Ctrl+C en la consola del lector o ejecuta `py -3.14 leer_arduino.py --detener` desde otra consola. Para cerrar el servidor, pulsa Ctrl+C en su consola.

El dashboard funciona con el lector detenido. En una instalación nueva aparece sin registros hasta que se guarda la primera detección. Los accesos directos del escritorio son locales y no forman parte del repositorio.

## Arquitectura

```text
Arduino ── USB serie ──► leer_arduino.py ──► Datos/RadarCentinela.csv
                               ↕                        │
                       calibracion.py                   │
                       memoria compartida               │
                               ↕                        ▼
                           dashboard.py ◄──────── lectura incremental
                               ↕ HTTP local
                   dashboard.html + analisis.js
```

- **Captura** — `leer_arduino.py` evita instancias duplicadas, valida las líneas y añade las detecciones al CSV. El puerto y la velocidad se configuran en este archivo.
- **Calibración** — `calibracion.py` calcula la mediana de al menos diez lecturas válidas. Un mínimo del 90 % debe quedar a ±3 cm de la mediana. Las muestras de calibración se excluyen del registro.
- **Detección** — El intervalo configurado del sensor es de 2 a 400 cm. Se acepta una medición válida si es menor o igual al fondo menos 10 cm. Hasta 50 cm inclusive se clasifica como alerta. El resto de las detecciones se clasifica como normal. Una lectura fuera de rango no añade filas.
- **Servidor** — `dashboard.py` sirve la interfaz en la dirección local. El navegador solicita novedades cada 200 ms mediante un desplazamiento en bytes. El estado en vivo y las solicitudes de recalibración pasan por memoria compartida.
- **Monitoreo** — `dashboard.html` muestra la distancia, el estado, el radar, los contadores diarios, la dispersión de los últimos 10 segundos, la frecuencia de los últimos 60 segundos y una tabla por fecha.
- **Análisis** — `analisis.js` calcula siete indicadores, actividad horaria y semanal, distribución de distancias, porcentaje diario de alertas, dispersión histórica con zoom y patrones de alertas. Los filtros se aplican a todo el panel.

## Datos y privacidad

La captura escribe en `Datos/RadarCentinela.csv` con las columnas `timestamp,distancia_cm,estado`. La hora local se guarda con el formato `AAAA-MM-DD HH:MM:SS.mmm`. La aplicación conserva el mismo archivo al reiniciarse. Si encuentra archivos diarios antiguos en `Datos`, migra las filas y mueve los originales verificados a `Respaldo_diarios`.

Git excluye los CSV, las carpetas de datos y respaldos, los entornos locales y las credenciales. Para trasladar el histórico a otro equipo, detén el lector y copia el archivo por separado de forma privada. Conserva una copia de seguridad antes de migrar.

## Diagnóstico rápido

| Síntoma | Comprobación |
| --- | --- |
| COM4 no disponible | Ejecuta `py -3.14 -m serial.tools.list_ports` y verifica el puerto asignado y si otra aplicación lo está usando. |
| Fondo inestable | Despeja el sensor, comprueba que las lecturas sean regulares y recalibra. |
| El servidor no arranca | Comprueba si ya está abierto en el puerto 8765. |
| El histórico está vacío | Verifica la carpeta Datos, el encabezado del CSV y las fechas seleccionadas. |

Las pruebas de `test_calibracion.py` usan un archivo temporal y no requieren el Arduino conectado.
