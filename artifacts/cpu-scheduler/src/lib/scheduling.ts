export interface Process {
  id: string;
  at: number;
  bt: number;
}

export interface ProcessResult extends Process {
  ct: number;
  tat: number;
  wt: number;
  rt: number;
}

export interface GanttBlock {
  processId: string;
  start: number;
  end: number;
  isIdle: boolean;
}

export interface ScheduleResult {
  results: ProcessResult[];
  gantt: GanttBlock[];
  steps: string[];
  avgTAT: number;
  avgWT: number;
  avgRT: number;
}

export type Algorithm = "FCFS" | "SJF" | "RR";

export function runFCFS(processes: Process[]): ScheduleResult {
  const sorted = [...processes].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const results: ProcessResult[] = [];
  const gantt: GanttBlock[] = [];
  const steps: string[] = [];
  let currentTime = 0;

  steps.push("FCFS sorts processes by Arrival Time and executes them in order.");
  steps.push("");

  for (const p of sorted) {
    if (currentTime < p.at) {
      steps.push(`CPU is idle from t=${currentTime} to t=${p.at} (waiting for ${p.id} to arrive).`);
      gantt.push({ processId: "Idle", start: currentTime, end: p.at, isIdle: true });
      currentTime = p.at;
    }
    const startTime = currentTime;
    const ct = currentTime + p.bt;
    const tat = ct - p.at;
    const wt = tat - p.bt;
    const rt = startTime - p.at;
    results.push({ ...p, ct, tat, wt, rt });
    gantt.push({ processId: p.id, start: startTime, end: ct, isIdle: false });
    steps.push(`Execute ${p.id}: Starts at t=${startTime}, BT=${p.bt} → CT=${ct}, TAT=CT-AT=${ct}-${p.at}=${tat}, WT=TAT-BT=${tat}-${p.bt}=${wt}, RT=${startTime}-${p.at}=${rt}`);
    currentTime = ct;
  }

  steps.push("");
  steps.push("Formulas: CT = Completion Time | TAT = CT - AT | WT = TAT - BT | RT = First CPU Start - AT");

  const avgTAT = results.reduce((s, r) => s + r.tat, 0) / results.length;
  const avgWT = results.reduce((s, r) => s + r.wt, 0) / results.length;
  const avgRT = results.reduce((s, r) => s + r.rt, 0) / results.length;

  return { results, gantt, steps, avgTAT, avgWT, avgRT };
}

export function runSJF(processes: Process[]): ScheduleResult {
  const n = processes.length;
  const remaining = processes.map(p => ({ ...p }));
  const completed: ProcessResult[] = [];
  const gantt: GanttBlock[] = [];
  const steps: string[] = [];
  const done = new Set<string>();
  let currentTime = 0;

  steps.push("SJF (Non-Preemptive): At each step, select the shortest available job among arrived processes.");
  steps.push("");

  while (done.size < n) {
    const available = remaining.filter(p => !done.has(p.id) && p.at <= currentTime);
    if (available.length === 0) {
      const nextAT = Math.min(...remaining.filter(p => !done.has(p.id)).map(p => p.at));
      steps.push(`No processes available at t=${currentTime}. CPU idle until t=${nextAT}.`);
      gantt.push({ processId: "Idle", start: currentTime, end: nextAT, isIdle: true });
      currentTime = nextAT;
      continue;
    }

    available.sort((a, b) => a.bt - b.bt || a.at - b.at || a.id.localeCompare(b.id));
    const p = available[0];
    const startTime = currentTime;
    const ct = currentTime + p.bt;
    const tat = ct - p.at;
    const wt = tat - p.bt;
    const rt = startTime - p.at;

    const arrivedList = available.map(x => `${x.id}(BT=${x.bt})`).join(", ");
    steps.push(`t=${startTime}: Available = [${arrivedList}] → Select ${p.id} (shortest BT=${p.bt}).`);
    steps.push(`  Execute ${p.id}: CT=${ct}, TAT=${tat}, WT=${wt}, RT=${rt}`);

    completed.push({ ...p, ct, tat, wt, rt });
    gantt.push({ processId: p.id, start: startTime, end: ct, isIdle: false });
    done.add(p.id);
    currentTime = ct;
  }

  steps.push("");
  steps.push("Formulas: CT = Completion Time | TAT = CT - AT | WT = TAT - BT | RT = First CPU Start - AT");

  const results = processes.map(p => completed.find(c => c.id === p.id)!);
  const avgTAT = results.reduce((s, r) => s + r.tat, 0) / results.length;
  const avgWT = results.reduce((s, r) => s + r.wt, 0) / results.length;
  const avgRT = results.reduce((s, r) => s + r.rt, 0) / results.length;

  return { results, gantt, steps, avgTAT, avgWT, avgRT };
}

export function runRR(processes: Process[], quantum: number): ScheduleResult {
  const n = processes.length;
  const remaining: Record<string, number> = {};
  const firstExec: Record<string, number> = {};
  const ct: Record<string, number> = {};
  processes.forEach(p => { remaining[p.id] = p.bt; });

  const sorted = [...processes].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const gantt: GanttBlock[] = [];
  const steps: string[] = [];

  steps.push(`Round Robin: Time Quantum = ${quantum}. Processes execute for at most TQ units, then rejoin the queue.`);
  steps.push("");

  let currentTime = 0;
  let completed = 0;
  const queue: string[] = [];
  const enqueued = new Set<string>();

  const addNewArrivals = (from: number, to: number) => {
    sorted.forEach(p => {
      if (p.at > from && p.at <= to && !enqueued.has(p.id) && remaining[p.id] > 0) {
        queue.push(p.id);
        enqueued.add(p.id);
      }
    });
  };

  sorted.filter(p => p.at === 0).forEach(p => { queue.push(p.id); enqueued.add(p.id); });

  while (completed < n) {
    if (queue.length === 0) {
      const remaining_procs = sorted.filter(p => remaining[p.id] > 0 && !enqueued.has(p.id));
      if (remaining_procs.length === 0) break;
      const nextAT = Math.min(...remaining_procs.map(p => p.at));
      steps.push(`Queue empty at t=${currentTime}. CPU idle until t=${nextAT}.`);
      gantt.push({ processId: "Idle", start: currentTime, end: nextAT, isIdle: true });
      addNewArrivals(currentTime, nextAT);
      currentTime = nextAT;
      continue;
    }

    const pid = queue.shift()!;
    const p = processes.find(x => x.id === pid)!;
    const execTime = Math.min(quantum, remaining[pid]);
    const startTime = currentTime;
    const endTime = currentTime + execTime;

    if (firstExec[pid] === undefined) firstExec[pid] = startTime;

    gantt.push({ processId: pid, start: startTime, end: endTime, isIdle: false });
    steps.push(`t=${startTime}: Execute ${pid} for ${execTime} unit(s) (remaining BT: ${remaining[pid]} → ${remaining[pid] - execTime}). Queue: [${queue.join(", ")}]`);

    currentTime = endTime;
    remaining[pid] -= execTime;

    addNewArrivals(startTime, currentTime);

    if (remaining[pid] > 0) {
      queue.push(pid);
      steps.push(`  ${pid} has ${remaining[pid]} BT left → re-added to queue.`);
    } else {
      ct[pid] = currentTime;
      completed++;
      steps.push(`  ${pid} completed at t=${currentTime}.`);
    }
  }

  const results: ProcessResult[] = processes.map(p => {
    const ctVal = ct[p.id] ?? currentTime;
    const tat = ctVal - p.at;
    const wt = tat - p.bt;
    const rt = (firstExec[p.id] ?? 0) - p.at;
    return { ...p, ct: ctVal, tat, wt, rt };
  });

  steps.push("");
  steps.push("Formulas: CT = Completion Time | TAT = CT - AT | WT = TAT - BT | RT = First CPU Start - AT");

  const avgTAT = results.reduce((s, r) => s + r.tat, 0) / results.length;
  const avgWT = results.reduce((s, r) => s + r.wt, 0) / results.length;
  const avgRT = results.reduce((s, r) => s + r.rt, 0) / results.length;

  return { results, gantt, steps, avgTAT, avgWT, avgRT };
}

export function runScheduler(algorithm: Algorithm, processes: Process[], quantum?: number): ScheduleResult {
  if (algorithm === "FCFS") return runFCFS(processes);
  if (algorithm === "SJF") return runSJF(processes);
  if (algorithm === "RR") return runRR(processes, quantum ?? 2);
  throw new Error("Unknown algorithm");
}

export const EXAMPLE_PROCESSES: Process[] = [
  { id: "P1", at: 0, bt: 6 },
  { id: "P2", at: 1, bt: 4 },
  { id: "P3", at: 2, bt: 2 },
  { id: "P4", at: 3, bt: 8 },
];

export const PROCESS_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#3b82f6",
  "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#84cc16",
];

export function getProcessColor(id: string, processes: Process[]): string {
  const idx = processes.findIndex(p => p.id === id);
  if (idx === -1) return "#9ca3af";
  return PROCESS_COLORS[idx % PROCESS_COLORS.length];
}
