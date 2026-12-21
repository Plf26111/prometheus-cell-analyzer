# PCP v1

**P1 offline.** ESP32 networking is disabled pending security updates. HTTP and WebSocket descriptions below refer to the dormant prototype.

JSON, one message per WebSocket frame, interface update 1 Hz. Sequence increases per session; uptime is monotonic, not a calendar timestamp. Device/session/channel identify samples. Millivolts, milliamps, degrees Celsius, mAh, mWh and milliohms. Unknown measurements are null, not zero.

Envelope: protocol=1, type=telemetry, sequence, device_id, session_id, channel_id, uptime_ms, data. Data: voltage_mv, current_ma, temperature_c, capacity_mah, energy_mwh, resistance_mohm, elapsed_s, state, simulated.

Initial firmware GET /api/v1/status returns the current envelope. GET /api/v1/device returns device metadata. WS on port 81 /ws/v1 sends telemetry. Production target: authenticated same-origin WS, HTTP commands for start/stop, configuration, fault acknowledgement and history. These mutating device endpoints are intentionally absent from the P1 firmware.

Browser simulator starts/stops locally. Deduplicate real history by device_id+session_id+channel_id+sequence; detect gaps. Never silently substitute simulated data for device measurements.

Browser P1 starts each test at sequence 0 in PRECHECK. Each timer update or terminal user action increments sequence once, independent of virtual speed. uptime_ms tracks virtual session time and can stay unchanged during transitions at the same elapsed_s. Idle previews are outside the test stream.
