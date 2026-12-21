export const duration = 18000;
export function sample(seconds, state = "RUNNING", session = "SIM-001") {
  const t = Math.min(duration, Math.max(0, seconds));
  const p = t / duration;
  const voltage = Math.round(4200 - 750 * p - 450 * p ** 8);
  const current = 500;
  const capacity = (current * t) / 3600;
  const energy =
    (current * (4200 * t - 375 * t * p - 50 * t * p ** 8)) / 3600000;
  return {
    protocol: 1,
    type: "telemetry",
    sequence: t,
    device_id: "SIMULATOR",
    session_id: session,
    channel_id: 1,
    uptime_ms: t * 1000,
    data: {
      voltage_mv: voltage,
      current_ma: state === "RUNNING" && t < duration ? current : 0,
      temperature_c: 25 + 4 * p,
      capacity_mah: capacity,
      energy_mwh: energy,
      resistance_mohm: null,
      elapsed_s: t,
      state: t === duration ? "COMPLETED" : state,
      simulated: true,
    },
  };
}

/**
 * @param {ReturnType<typeof sample>} previous
 * @param {{type:"start"|"reset"|"ack",session:string}|{type:"stop"|"fault"}|{type:"tick",session:string,speed:number}} event
 * @returns {ReturnType<typeof sample>}
 */
export function transition(previous, event) {
  const { state, elapsed_s } = previous.data;
  if (event.type === "reset" || (event.type === "ack" && state === "FAULT")) {
    return sample(0, "IDLE", event.session);
  }
  if (
    event.type === "start" &&
    ["IDLE", "STOPPED", "COMPLETED"].includes(state)
  ) {
    return sample(0, "PRECHECK", event.session);
  }
  if (state !== "PRECHECK" && state !== "RUNNING") return previous;

  let nextState;
  let elapsed = elapsed_s;
  switch (event.type) {
    case "stop":
      nextState = "STOPPED";
      break;
    case "fault":
      nextState = "FAULT";
      break;
    case "tick":
      if (event.session !== previous.session_id) return previous;
      nextState = "RUNNING";
      if (state === "RUNNING") elapsed += event.speed;
      break;
    default:
      return previous;
  }
  const next = sample(elapsed, nextState, previous.session_id);
  next.sequence = previous.sequence + 1;
  return next;
}

export function isBrowserResult(record) {
  return (
    record?.protocol === 1 &&
    record.type === "telemetry" &&
    record.device_id === "SIMULATOR" &&
    record.channel_id === 1 &&
    typeof record.session_id === "string" &&
    /^SIM-\d+$/.test(record.session_id) &&
    record.data?.simulated === true &&
    ["STOPPED", "COMPLETED", "FAULT"].includes(record.data.state) &&
    Number.isFinite(record.data.elapsed_s) &&
    [record.data.capacity_mah, record.data.energy_mwh].every(
      (v) => v === null || Number.isFinite(v),
    )
  );
}
