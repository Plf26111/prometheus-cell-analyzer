import React, { useEffect, useState } from "react";

const fields = [
  ["voltage_mv", "Tensão", "mV"],
  ["current_ma", "Corrente", "mA"],
  ["temperature_c", "Temperatura", "°C"],
  ["capacity_mah", "Capacidade", "mAh"],
  ["energy_mwh", "Energia", "mWh"],
  ["resistance_mohm", "Resistência", "mΩ"],
] as const;

type Frame = {
  sequence: number;
  data: Record<typeof fields[number][0], number | null>;
};

export default function Lite() {
  const [frame, setFrame] = useState<Frame | null>(null);
  useEffect(() => {
    let stopped = false;
    let timer: number;
    async function poll() {
      try {
        const response = await fetch("/lite.json", {
          cache: "no-store", signal: AbortSignal.timeout(1500),
        });
        const f = await response.json();
        if (!response.ok || f?.protocol !== 1 || f.type !== "telemetry" ||
            f.device_id !== "UNO-SIM" || f.channel_id !== 1 ||
            f.session_id !== "LITE-DEMO" || f.data?.simulated !== true ||
            f.data.state !== "IDLE" || !Number.isSafeInteger(f.sequence) ||
            !fields.every(([key]) => f.data[key] === null || Number.isFinite(f.data[key])))
          throw Error("PCP");
        if (!stopped) setFrame(f);
      } catch {
        if (!stopped) setFrame(null);
      }
      if (!stopped) timer = window.setTimeout(poll, 1000);
    }
    poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, []);
  return <main>
    <header><h1>PROMETHEUS <span>/ Lite</span></h1>
      <strong className="tag">SIMULAÇÃO · CH 01</strong></header>
    <section className="panel">
      <h2>{frame ? "IDLE" : "Sem telemetria válida"}</h2>
      <p>UNO-SIM · PCP v1 · sequência {frame?.sequence ?? "—"}</p>
    </section>
    <section className="metrics">{fields.map(([key, label, unit]) =>
      <article key={key}><small>{label}</small>
        <b>{frame?.data[key] ?? "—"}<em> {unit}</em></b></article>)}</section>
    <footer>Somente leitura · Dados sintéticos · <a href="/">Simulador de ensaios</a></footer>
  </main>;
}
