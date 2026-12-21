import json
import os
import unittest
from unittest.mock import patch

from lite import Stream, demo, decode


def encode(frame):
    return json.dumps(frame).encode() + b"\r\n"


class LiteTests(unittest.TestCase):
    def test_nullable(self):
        frame = demo(1)
        frame["data"]["temperature_c"] = None
        self.assertEqual(decode(encode(frame)), frame)

    def test_reject_other_sources(self):
        for key, value in (("protocol", 2), ("device_id", "ESP32"),
                           ("channel_id", 2), ("sequence", -1)):
            with self.assertRaises(ValueError):
                decode(encode(dict(demo(0), **{key: value})))

    def test_reject_unsafe_data(self):
        for key, value in (("simulated", False), ("simulated", 1),
                           ("current_ma", True), ("state", "RUNNING"),
                           ("voltage_mv", float("nan"))):
            frame = demo(1)
            frame["data"][key] = value
            with self.assertRaises(ValueError):
                decode(encode(frame))

    def test_reset_latches(self):
        stream = Stream()
        for n in (2, 0, 3):
            stream.ingest(encode(demo(n)))
        self.assertTrue(stream.halted)
        self.assertIsNone(stream.read())

    def test_stale_or_invalid(self):
        stream = Stream()
        with patch("lite.time.monotonic", side_effect=[0, 3]):
            stream.ingest(encode(demo(0)))
            self.assertIsNone(stream.read())
        for line in (b"bad\n", b"x"*513, encode(demo(4)).strip()):
            stream.ingest(line)
            self.assertIsNone(stream.read())

    @unittest.skipUnless(hasattr(os, "openpty"), "POSIX virtual serial port")
    def test_virtual_usb(self):
        import serial
        master, slave = os.openpty()
        try:
            with serial.Serial(os.ttyname(slave), 115200, timeout=1) as port:
                os.write(master, encode(demo(5)))
                self.assertEqual(decode(port.read_until(b"\n", 513)), demo(5))
        finally:
            os.close(master)
            os.close(slave)
