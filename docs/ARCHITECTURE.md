# Architecture v0.1
One simulated channel; ESP32-WROOM-32 target; no display. React/TypeScript/Vite UI. AP and STA Wi-Fi with HTTP and WebSocket; no cloud required. Firmware is authoritative for future physical measurements, not browser. Bluetooth deferred.

P1: browser simulator at 1 Hz, start/stop/reset, charts, IndexedDB history and CSV. Firmware skeleton provides simulated telemetry and read-only API via WebSocket port 81 and HTTP port 80. Separate ports simplify initial debugging; consolidate to /ws/v1 on same origin in a later release. Browser simulator currently independent of ESP32.

Storage target: NVS for settings; LittleFS for finalized sessions and 5-second chart checkpoints; IndexedDB mirror. Persisted firmware data and synchronization are future tasks, not implemented in P1 skeleton. Every record is labeled simulated. Do not store passwords in Git.

State machine target: IDLE → PRECHECK → RUNNING → COMPLETED or FAULT; STOPPED for manual cancellation. Fault acknowledgment cannot restart tests. Future physical measurements run only after local hardware authorization. No GPIO actuation in P1.
