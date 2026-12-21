import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("P1 firmware blocks network setup and polling even with local credentials", () => {
  const source = readFileSync(new URL("../../firmware/src/main.cpp", import.meta.url), "utf8");
  assert.match(source, /constexpr bool networkEnabled = false;/);
  for (const [entry, operation] of [["setup", "WiFi.mode"], ["loop", "http.handleClient"]]) {
    const body = source.split("void " + entry + "(){")[1];
    assert.match(body.slice(0, body.indexOf(operation)), /if\(!networkEnabled \|\| [^{}]+\{[^{}]*return;/);
  }
});
