#include <Arduino.h>

// Synthetic idle frames only. No command parser or load outputs.
void setup() { Serial.begin(115200); }

void loop() {
  static unsigned long last = 0, sequence = 0;
  const unsigned long now = millis();
  if (now - last < 1000) return;
  last = now;
  Serial.print(F("{\"protocol\":1,\"type\":\"telemetry\",\"device_id\":\"UNO-SIM\","
                 "\"session_id\":\"LITE-DEMO\",\"channel_id\":1,\"sequence\":"));
  Serial.print(sequence++);
  Serial.print(F(",\"uptime_ms\":"));
  Serial.print(now);
  Serial.println(F(",\"data\":{\"simulated\":true,\"state\":\"IDLE\",\"elapsed_s\":0,"
                   "\"voltage_mv\":4200,\"current_ma\":0,\"temperature_c\":25,"
                   "\"capacity_mah\":0,\"energy_mwh\":0,\"resistance_mohm\":null}}"));
}
