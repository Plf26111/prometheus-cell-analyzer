#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <WebSocketsServer.h>
#include <LittleFS.h>
#if __has_include("local_config.h")
#include "local_config.h"
#endif
#ifndef PROM_AP_PASSWORD
#define PROM_AP_PASSWORD ""
#endif
#ifndef PROM_STA_SSID
#define PROM_STA_SSID ""
#endif
#ifndef PROM_STA_PASSWORD
#define PROM_STA_PASSWORD ""
#endif
WebServer http(80);
WebSocketsServer ws(81);
uint32_t last=0, seq=0;
String payload(){
  char buf[640];
  snprintf(buf,sizeof(buf),"{\"protocol\":1,\"type\":\"telemetry\",\"sequence\":%lu,\"device_id\":\"PROM-SIM\",\"session_id\":\"DEMO\",\"channel_id\":1,\"uptime_ms\":%lu,\"data\":{\"voltage_mv\":%u,\"current_ma\":0,\"temperature_c\":25.0,\"capacity_mah\":0,\"energy_mwh\":0,\"resistance_mohm\":null,\"elapsed_s\":0,\"state\":\"IDLE\",\"simulated\":true}}",(unsigned long)seq,(unsigned long)millis(),4200U);
  return String(buf);
}
// Keep network services offline pending a reviewed Arduino-ESP32 upgrade.
constexpr bool networkEnabled = false;
void setup(){
  Serial.begin(115200);
  // No physical load or battery GPIO configured.
  if(!networkEnabled || strlen(PROM_AP_PASSWORD)<8){Serial.println("P1 offline: network disabled.");return;}
  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP("PROMETHEUS",PROM_AP_PASSWORD);
  if(strlen(PROM_STA_SSID)>0) WiFi.begin(PROM_STA_SSID,PROM_STA_PASSWORD);
  LittleFS.begin(false);
  http.on("/api/v1/device",[](){http.send(200,"application/json","{\"device_id\":\"PROM-SIM\",\"protocol\":1,\"simulated\":true}");});
  http.on("/api/v1/status",[](){http.send(200,"application/json",payload());});
  http.on("/",[](){if(LittleFS.exists("/index.html")){File f=LittleFS.open("/index.html","r");http.streamFile(f,"text/html");f.close();}else http.send(200,"text/plain","PROMETHEUS simulated telemetry; GET /api/v1/status");});
  http.serveStatic("/assets/",LittleFS,"/assets/");
  http.begin();ws.begin();
  Serial.println(WiFi.softAPIP());
}
void loop(){
  if(!networkEnabled || strlen(PROM_AP_PASSWORD)<8){delay(100);return;}
  http.handleClient();ws.loop();
  if(millis()-last>=1000){last=millis();seq++;String message=payload();ws.broadcastTXT(message);}
  delay(2);
}
