# PCP v1

**P1 offline.** ESP32 networking is disabled pending security updates. HTTP and WebSocket descriptions below refer to the dormant prototype.

JSON, one message per WebSocket frame, interface update 1 Hz. Sequence increases per session; uptime is monotonic, not a calendar timestamp. Device/session/channel identify samples. Millivolts, milliamps, degrees Celsius, mAh, mWh and milliohms. Unknown measurements are null, not zero.

Envelope: protocol=1, type=telemetry, sequence, device_id, session_id, channel_id, uptime_ms, data. Data: voltage_mv, current_ma, temperature_c, capacity_mah, energy_mwh, resistance_mohm, elapsed_s, state, simulated.

Initial firmware GET /api/v1/status returns the current envelope. GET /api/v1/device returns device metadata. WS on port 81 /ws/v1 sends telemetry. Production target: authenticated same-origin WS, HTTP commands for start/stop, configuration, fault acknowledgement and history. These mutating device endpoints are intentionally absent from the P1 firmware.

Browser simulator starts/stops locally. Deduplicate real history by device_id+session_id+channel_id+sequence; detect gaps. Never silently substitute simulated data for device measurements.

Browser P1 starts each test at sequence 0 in PRECHECK. Each timer update or terminal user action increments sequence once, independent of virtual speed. uptime_ms tracks virtual session time and can stay unchanged during transitions at the same elapsed_s. Idle previews are outside the test stream.

## Lite • perfil serial simulado

O Uno clássico emite um objeto PCP v1 por linha ASCII, 115200 baud, 8N1, CRLF, aproximadamente 1 Hz. A ponte aceita LF ou CRLF, até 512 bytes incluindo terminador. Exige UNO-SIM, sessão de demonstração LITE-DEMO, canal 1, IDLE e simulated=true. O contador de sequência cresce independentemente de elapsed_s, que permanece zero sem ensaio. Campos de medição ausentes no instrumento são null. O identificador fixo não serve para persistência entre reinicializações.

A ponte Python serve web/dist e GET /lite.json na mesma origem local. A resposta contém a última amostra, sem fila ou gravação. Consultas podem repetir ou pular sequências. Quadro inválido, ausência de amostra ou idade de 3 s resulta em HTTP 503 até nova amostra válida. Sequência repetida ou regressiva e regressão do relógio bloqueiam a sessão até reinício manual da ponte, inclusive no estouro do contador. Não há comando serial, reconexão automática ou substituição por dados de demonstração em caso de erro serial.

O modo padrão gera linhas em memória. O argumento opcional --port CAMINHO substitui o gerador por leitura via pySerial, exclusivamente para uma origem simulada. A abertura de uma porta real pode reiniciar o Uno. Usar somente portas virtuais nesta fase. A identificação do envelope não autentica o dispositivo. Nenhum dado físico é admitido neste perfil.
