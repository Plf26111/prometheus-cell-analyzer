# P2 — Preliminary hardware study (not a wiring diagram)
Goal: one channel, discharge-only, voltage/current/temperature, experimental DC resistance estimate. No charging and no purchase release until review.

Conceptual signal path: known compatible cell → protected test fixture → safety isolation → controlled electronic load. Independent hardware fault path disconnects load; measurement path to current/voltage monitor and temperature sensor → MCU → web telemetry. Control interface never overrides hardware cutoff.

Candidate parts, estimate in BRL (not quotations, freight excluded):
| Item | Range | Status |
|---|---:|---|
| ESP32-WROOM-32 dev board | 25–42 | Candidate |
| INA226 current/voltage module | 12–25 | Check actual shunt, calibration and layout |
| Suitable test fixture | 4–8 | Review contacts and current rating |
| Load stage/thermal management | 10–20 | Requires design and review |
| Temperature sensing | 2–5 | Verify accuracy and placement |
| Independent protections/board/wiring | 15–30 | Must not be omitted |
| Total | 68–130 | Preliminary; excludes extras |

Budget R$100 is a goal, not an approval to omit protection. The actual costs of protection and a safe test fixture may exceed the estimate. No final BOM, schematic or component values for power stage yet. Avoid hot load components near printed PLA.

Measurement formulas for simulated or calibrated samples: Q_mAh = sum(I_mA × dt_seconds / 3600); E_mWh = sum(V_mV × I_mA × dt_seconds / 3600000). DC resistance is deltaV/deltaI, but contact resistance and timing affect result. INA226 supports shunt/bus measurement, programmable averaging and calibration: https://www.ti.com/lit/ds/symlink/ina226.pdf. Do not treat module resolution as achieved precision.

Required before purchase: confirm exact inventory (ESP32, soldering iron, bench source, cables), specific compatible manufacturer cell datasheet and test fixture, independent cutoff design reviewed by technician, worst-case power and thermal budget, shunt calibration and fault-injection validation plan.

Historical estimates only. See the [updated review and budget scenarios](P2.md) before considering costs.

[Lite with existing Uno](LITE.md) updates the purchasing assumptions for the USB variant.
