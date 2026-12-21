# Architecture v0.1

**P1 offline.** ESP32 networking is disabled pending security updates. HTTP and WebSocket descriptions below refer to the dormant prototype.

One simulated channel; ESP32-WROOM-32 target; no display. React/TypeScript/Vite UI. AP and STA Wi-Fi with HTTP and WebSocket; no cloud required. Firmware is authoritative for future physical measurements, not browser. Bluetooth deferred.

P1: browser simulator at 1 Hz, start/stop/reset, charts, IndexedDB history and CSV. Firmware skeleton provides simulated telemetry and read-only API via WebSocket port 81 and HTTP port 80. Separate ports simplify initial debugging; consolidate to /ws/v1 on same origin in a later release. Browser simulator currently independent of ESP32.

Storage target: NVS for settings; LittleFS for finalized sessions and 5-second chart checkpoints; IndexedDB mirror. Persisted firmware data and synchronization are future tasks, not implemented in P1 skeleton. Every record is labeled simulated. Do not store passwords in Git.

State machine target: IDLE → PRECHECK → RUNNING → COMPLETED or FAULT; STOPPED for manual cancellation. Fault acknowledgment cannot restart tests. Future physical measurements run only after local hardware authorization. No GPIO actuation in P1.

The browser reducer emits PRECHECK for one timer cycle (synthetic only), then RUNNING. STOPPED, COMPLETED and injected FAULT save a final summary. Acknowledgement returns to IDLE. Reset discards active progress. No reload resumes a session. IndexedDB and CSV accept only terminal channel 1 SIMULATOR summaries with simulated=true. The ESP32 demo remains independent.

[Lite](LITE.md) adds an independent Uno simulator target and a loopback-only Python bridge. The read-only ?lite view shares the React build and styles, without writing to browser history or controlling the device.
