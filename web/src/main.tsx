import Lite from "./Lite";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { sample, duration, transition, isBrowserResult } from "./sim.mjs";
import "./style.css";
type RecordType = ReturnType<typeof sample>;
function db() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const r = indexedDB.open("prometheus", 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("sessions", { keyPath: "session_id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}
async function save(s: RecordType) {
  const d = await db();
  await new Promise<void>((resolve, reject) => {
    const tx = d.transaction("sessions", "readwrite");
    tx.objectStore("sessions").put(s);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  d.close();
}
async function history() {
  const d = await db();
  return new Promise<RecordType[]>((resolve, reject) => {
    const r = d.transaction("sessions").objectStore("sessions").getAll();
    r.onsuccess = () => {
      d.close();
      resolve(r.result.filter(isBrowserResult));
    };
    r.onerror = () => {
      d.close();
      reject(r.error);
    };
  });
}
function newSession() {
  return "SIM-" + Date.now();
}
function App() {
  const [s, dispatch] = React.useReducer(
    transition,
    sample(0, "IDLE", newSession()),
  );
  const d = s.data,
    state = d.state,
    elapsed = d.elapsed_s,
    session = s.session_id;
  const active = state === "RUNNING" || state === "PRECHECK";
  const [speed, setSpeed] = useState(60),
    [records, setRecords] = useState<RecordType[]>([]),
    [notice, setNotice] = useState("");
  useEffect(() => {
    history()
      .then(setRecords)
      .catch(() => setNotice("Histórico indisponível."));
  }, []);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(
      () => dispatch({ type: "tick", speed, session }),
      1000,
    );
    return () => clearInterval(id);
  }, [active, speed, session]);
  useEffect(() => {
    if (isBrowserResult(s))
      save(s)
        .then(history)
        .then(setRecords)
        .catch(() => setNotice("Não foi possível salvar o teste."));
  }, [s]);
  const metrics = [
    ["Tensão", (d.voltage_mv / 1000).toFixed(3), "V"],
    ["Corrente", d.current_ma, "mA"],
    ["Capacidade", d.capacity_mah.toFixed(1), "mAh"],
    ["Energia", (d.energy_mwh / 1000).toFixed(3), "Wh"],
    ["Temperatura", d.temperature_c.toFixed(1), "°C"],
    ["Resistência", "—", "mΩ"],
  ];
  const points = Array.from({ length: 121 }, (_, i) => {
    const t = (i * duration) / 120;
    return [48 + i * 6, 20 + (4200 - sample(t).data.voltage_mv) * 0.18];
  });
  const line = points
    .filter((_, i) => (i * duration) / 120 <= elapsed)
    .map((p) => p.join(","))
    .join(" ");
  function exportCsv() {
    const rows = [
      [
        "session_id",
        "elapsed_s",
        "capacity_mah",
        "energy_mwh",
        "state",
        "simulated",
      ],
      ...records.map((r) => [
        r.session_id,
        r.data.elapsed_s,
        r.data.capacity_mah,
        r.data.energy_mwh,
        r.data.state,
        r.data.simulated,
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "prometheus-simulated.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <main>
      <header>
        <div>
          <small>INSTRUMENTAÇÃO / V0.1</small>
          <h1>
            PROMETHEUS<span> / Cell Analyzer</span>
          </h1>
        </div>
        <strong className="tag">SIMULAÇÃO · CH 01</strong>
      </header>
      <section className="controls">
        <div>
          <small>ESTADO</small>
          <h2>{state}</h2>
        </div>
        <label>
          Velocidade virtual{" "}
          <select value={speed} onChange={(e) => setSpeed(+e.target.value)}>
            <option value={1}>1x</option>
            <option value={60}>60x</option>
            <option value={300}>300x</option>
          </select>
        </label>
        <button
          disabled={active || state === "FAULT"}
          onClick={() => dispatch({ type: "start", session: newSession() })}
        >
          Iniciar
        </button>
        <button disabled={!active} onClick={() => dispatch({ type: "stop" })}>
          Parar
        </button>
        <button disabled={!active} onClick={() => dispatch({ type: "fault" })}>
          Simular falha
        </button>
        <button
          onClick={() =>
            dispatch({
              type: state === "FAULT" ? "ack" : "reset",
              session: newSession(),
            })
          }
        >
          {state === "FAULT" ? "Reconhecer falha" : "Reset"}
        </button>
      </section>
      {state === "PRECHECK" && (
        <p role="status">Pré-verificação simulada · sem leitura de sensores.</p>
      )}
      {state === "FAULT" && (
        <p role="alert">
          Falha simulada. Ensaio interrompido. Reconheça a falha para voltar ao
          estado inicial.
        </p>
      )}
      <section className="metrics">
        {metrics.map(([label, value, unit]) => (
          <article key={label}>
            <small>{label}</small>
            <b>
              {value}
              <em> {unit}</em>
            </b>
          </article>
        ))}
      </section>
      <section className="panel">
        <h2>Curva de descarga</h2>
        <p>
          {Math.floor(elapsed / 60)} min virtuais ·{" "}
          {((elapsed / duration) * 100).toFixed(1)}%
        </p>
        <svg
          viewBox="0 0 800 270"
          role="img"
          aria-label="Curva de descarga simulada"
        >
          {[4200, 3900, 3600, 3300, 3000].map((v) => (
            <g key={v}>
              <line
                x1="48"
                x2="768"
                y1={20 + (4200 - v) * 0.18}
                y2={20 + (4200 - v) * 0.18}
                stroke="#283546"
              />
              <text
                x="4"
                y={24 + (4200 - v) * 0.18}
                fill="#a5b2c4"
                fontSize="12"
              >
                {v / 1000}V
              </text>
            </g>
          ))}
          <polyline
            points={points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#40536a"
            strokeDasharray="4 5"
          />
          <polyline
            points={line}
            fill="none"
            stroke="#52d9bd"
            strokeWidth="3"
          />
          <circle
            cx={48 + (720 * elapsed) / duration}
            cy={20 + (4200 - d.voltage_mv) * 0.18}
            r="4"
            fill="#52d9bd"
          />
        </svg>
        <progress value={elapsed} max={duration} />
      </section>
      <section className="panel">
        <div className="bar">
          <h2>Histórico simulado</h2>
          <button onClick={exportCsv} disabled={!records.length}>
            Exportar CSV
          </button>
        </div>
        {notice && <p role="alert">{notice}</p>}
        {records.length === 0 ? (
          <p>Nenhum teste finalizado.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Sessão</th>
                <th>mAh</th>
                <th>Wh</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.session_id}>
                  <td>{r.session_id}</td>
                  <td>{r.data.capacity_mah?.toFixed(1) ?? "—"}</td>
                  <td>
                    {r.data.energy_mwh == null
                      ? "—"
                      : (r.data.energy_mwh / 1000).toFixed(2)}
                  </td>
                  <td>{r.data.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <footer>Dados sintéticos; não conectado a bateria física.</footer>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(new URLSearchParams(location.search).has("lite") ? <Lite /> : <App />);
