export const duration = 18000;
export function sample(seconds, state = "RUNNING", session = "SIM-001") {
  const t = Math.min(duration, Math.max(0, seconds));
  const p = t / duration;
  const voltage = Math.round(4200 - 750*p - 450*p**8);
  const current = 500;
  const capacity = current*t/3600;
  const energy = current*(4200*t - 375*t*p - 50*t*p**8)/3600000;
  return {protocol:1,type:"telemetry",sequence:t,device_id:"SIMULATOR",session_id:session,channel_id:1,uptime_ms:t*1000,data:{voltage_mv:voltage,current_ma:state==="RUNNING"&&t<duration?current:0,temperature_c:25+4*p,capacity_mah:capacity,energy_mwh:energy,resistance_mohm:null,elapsed_s:t,state:t===duration?"COMPLETED":state,simulated:true}};
}
