import test from "node:test";
import assert from "node:assert/strict";
import { sample, transition, isBrowserResult, duration } from "../src/sim.mjs";

const session = "SIM-123";
const idle = sample(0, "IDLE");
const pre = transition(idle, { type: "start", session });
const tick = { type: "tick", speed: 300, session };
const running = transition(pre, tick);
const step = transition(running, tick);

test("precheck and accelerated time keep distinct PCP sequences", () => {
  assert.equal(pre.data.state, "PRECHECK");
  assert.equal(pre.data.current_ma, 0);
  assert.equal(running.data.state, "RUNNING");
  assert.equal(step.data.elapsed_s, 300);
  assert.deepEqual(
    [pre, running, step].map((s) => s.sequence),
    [0, 1, 2],
  );
  assert.equal(
    transition(step, { ...tick, speed: duration }).data.state,
    "COMPLETED",
  );
});

test("fault latches until acknowledgement and never resumes", () => {
  for (const source of [pre, step]) {
    const fault = transition(source, { type: "fault" });
    assert.equal(fault.data.state, "FAULT");
    assert.equal(fault.data.current_ma, 0);
    assert.equal(fault.data.capacity_mah, source.data.capacity_mah);
    assert.equal(fault.sequence, source.sequence + 1);
    assert.ok(isBrowserResult(fault));
    for (const event of [tick, { type: "start", session }, { type: "stop" }])
      assert.equal(transition(fault, event), fault);
    const ack = transition(fault, { type: "ack", session: "SIM-124" });
    assert.equal(ack.data.state, "IDLE");
    assert.equal(transition(ack, tick), ack);
  }
});

test("stop, reset and stale ticks", () => {
  const stopped = transition(step, { type: "stop" });
  assert.ok(isBrowserResult(stopped));
  assert.equal(transition(stopped, tick), stopped);
  const reset = transition(step, { type: "reset", session: "SIM-124" });
  assert.equal(reset.data.state, "IDLE");
  assert.equal(reset.data.elapsed_s, 0);
  const fresh = transition(reset, { type: "start", session: "SIM-125" });
  assert.equal(transition(fresh, tick), fresh);
});

test("history excludes other sources and preserves unavailable measurements", () => {
  const result = sample(duration, "COMPLETED", session);
  assert.ok(isBrowserResult(result));
  assert.ok(
    isBrowserResult({ ...result, data: { ...result.data, energy_mwh: null } }),
  );
  for (const item of [
    null,
    step,
    { ...result, device_id: "PROM-SIM" },
    { ...result, data: { ...result.data, simulated: false } },
  ])
    assert.equal(isBrowserResult(item), false);
});
