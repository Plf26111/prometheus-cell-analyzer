# PROMETHEUS engineering instructions
- Keep simulated and physical telemetry strictly separate. Every simulated record has simulated=true.
- P0/P1 must not configure physical load GPIOs, charge cells, or energize a battery.
- No automatic restart after a fault or reset. Future physical safety must be independent of Wi-Fi, browser, and firmware.
- Keep all credentials local and never commit secrets. Local network only.
- Maintain PCP v1, explicit units and nullable values for unavailable measurements. Add tests for changes.
- Do not claim electrical safety, calibrated accuracy, or hardware validation based on simulation.
- P2 remains a requirements study until reviewed by a qualified electronics technician. Do not generate a build-ready circuit for unknown reclaimed cells until review and safe test conditions.
- Report what was tested and what remains untested.
