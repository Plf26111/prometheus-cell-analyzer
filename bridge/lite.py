"""Read-only Uno simulator bridge. No serial device opened by default."""
import argparse
import json
import math
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DIST = Path(__file__).resolve().parents[1] / "web/dist"
HOST = "127.0.0.1"
PORT = 8765


def demo(n):
    return dict(protocol=1, type="telemetry", device_id="UNO-SIM",
                session_id="LITE-DEMO", channel_id=1, sequence=n, uptime_ms=n*1000,
                data=dict(simulated=True, state="IDLE", elapsed_s=0, voltage_mv=4200,
                          current_ma=0, temperature_c=25, capacity_mah=0,
                          energy_mwh=0, resistance_mohm=None))


def decode(line):
    if len(line) > 512 or not line.endswith(b"\n"):
        raise ValueError("incomplete frame")
    frame = json.loads(line)
    # Accept only the fixed synthetic idle profile, including all nullable keys.
    expected = demo(0)
    for key in ("sequence", "uptime_ms"):
        value = frame[key]
        if type(value) is not int or not 0 <= value <= 0xffffffff:
            raise ValueError(key)
        expected[key] = value
    for key, value in expected["data"].items():
        if type(value) is int:
            actual = frame["data"][key]
            if actual is None or (type(actual) in (int, float) and math.isfinite(actual)):
                expected["data"][key] = actual
            else:
                raise ValueError(key)
    if (frame != expected or frame["data"]["simulated"] is not True
            or type(frame["channel_id"]) is not int or type(frame["protocol"]) is not int):
        raise ValueError("unexpected source or profile")
    return frame


class Stream:
    def __init__(self):
        self.latest = None
        self.position = (-1, -1)
        self.halted = False

    def ingest(self, line):
        try:
            frame = decode(line)
            if frame["sequence"] <= self.position[0] or frame["uptime_ms"] < self.position[1]:
                self.halted = True
            if self.halted:
                raise ValueError("restart bridge after reset")
            self.position = frame["sequence"], frame["uptime_ms"]
            self.latest = time.monotonic(), frame
        except (ValueError, KeyError, TypeError, OverflowError, RecursionError):
            self.latest = None

    def read(self):
        item = self.latest
        return item[1] if item and time.monotonic() - item[0] < 3 else None


def receive(stream, port):
    if port is None:
        n = 0
        while True:
            stream.ingest(json.dumps(demo(n)).encode() + b"\n")
            time.sleep(1)
            n += 1
    else:
        try:
            while True:
                stream.ingest(port.read_until(b"\n", 513))
        finally:
            stream.latest = None


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def do_GET(self):
        if self.headers.get("Host") != f"{HOST}:{PORT}":
            return self.send_error(403)
        if self.path != "/lite.json":
            return super().do_GET()
        frame = self.server.stream.read()
        self.send_response(200 if frame else 503)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(json.dumps(frame).encode())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", help="explicit serial path for Uno simulation only")
    args = parser.parse_args()
    if not (DIST / "index.html").exists():
        parser.error("Build web/dist first")
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.stream = Stream()
    port = None
    if args.port:
        import serial
        port = serial.Serial(args.port, 115200, timeout=2)
    threading.Thread(target=receive, args=(server.stream, port), daemon=True).start()
    print(f"http://{HOST}:{PORT}/?lite")
    server.serve_forever()
