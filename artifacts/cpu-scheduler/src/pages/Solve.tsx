import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Play, Lightbulb, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Algorithm, EXAMPLE_PROCESSES, Process, runScheduler } from "@/lib/scheduling";
import ProcessInputTable from "@/components/ProcessInputTable";

const ALGORITHMS: { value: Algorithm; label: string }[] = [
  { value: "FCFS", label: "FCFS — First Come First Serve" },
  { value: "SJF", label: "SJF — Shortest Job First" },
  { value: "RR", label: "RR — Round Robin" },
];

export default function Solve() {
  const [, setLocation] = useLocation();
  const [algorithm, setAlgorithm] = useState<Algorithm>("FCFS");
  const [processes, setProcesses] = useState<Process[]>([
    { id: "P1", at: 0, bt: 5 },
    { id: "P2", at: 1, bt: 3 },
    { id: "P3", at: 2, bt: 4 },
  ]);
  const [quantum, setQuantum] = useState(2);
  const [solving, setSolving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedAlgo = localStorage.getItem("cpu-solver-algorithm") as Algorithm;
    if (savedAlgo && ["FCFS", "SJF", "RR"].includes(savedAlgo)) {
      setAlgorithm(savedAlgo);
    }
    const savedInput = localStorage.getItem("cpu-solver-last-input");
    if (savedInput) {
      try {
        const parsed = JSON.parse(savedInput);
        if (parsed.processes) setProcesses(parsed.processes);
        if (parsed.quantum) setQuantum(parsed.quantum);
      } catch {}
    }
  }, []);

  const loadExample = () => {
    setProcesses(EXAMPLE_PROCESSES);
  };

  const validate = (): string => {
    if (processes.length === 0) return "Add at least one process.";
    for (const p of processes) {
      if (!p.id.trim()) return "All processes must have an ID.";
      if (isNaN(p.at) || p.at < 0) return `${p.id}: Arrival Time must be >= 0.`;
      if (isNaN(p.bt) || p.bt < 1) return `${p.id}: Burst Time must be >= 1.`;
    }
    const ids = processes.map(p => p.id.trim());
    if (new Set(ids).size !== ids.length) return "Process IDs must be unique.";
    if (algorithm === "RR" && (isNaN(quantum) || quantum < 1)) return "Time Quantum must be >= 1.";
    return "";
  };

  const handleSolve = () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setSolving(true);

    setTimeout(() => {
      const result = runScheduler(algorithm, processes, quantum);
      const id = Date.now().toString();

      const payload = { algorithm, processes, quantum, result, id };
      localStorage.setItem("cpu-solver-last-result", JSON.stringify(payload));
      localStorage.setItem("cpu-solver-last-input", JSON.stringify({ processes, quantum }));
      localStorage.setItem(`cpu-solver-result-${id}`, JSON.stringify(payload));

      const history = JSON.parse(localStorage.getItem("cpu-solver-history") || "[]");
      history.unshift({
        id,
        algorithm,
        processCount: processes.length,
        avgWT: result.avgWT,
        avgTAT: result.avgTAT,
        timestamp: Date.now(),
      });
      localStorage.setItem("cpu-solver-history", JSON.stringify(history.slice(0, 20)));

      setSolving(false);
      setLocation("/result");
    }, 400);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setLocation("/")}
          className="h-8 w-8"
          data-testid="button-go-home"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-xl font-bold">Configure Problem</h1>
          <p className="text-sm text-muted-foreground">Enter process data and select an algorithm</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Algorithm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map(a => (
              <button
                key={a.value}
                onClick={() => setAlgorithm(a.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                  algorithm === a.value
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-background text-foreground border-border hover:bg-muted/60"
                }`}
                data-testid={`button-algo-${a.value}`}
              >
                {a.label}
              </button>
            ))}
          </div>

          {algorithm === "RR" && (
            <div className="flex items-center gap-3 pt-1">
              <Label htmlFor="quantum" className="text-sm font-medium whitespace-nowrap">Time Quantum</Label>
              <Input
                id="quantum"
                type="number"
                min={1}
                value={quantum}
                onChange={e => setQuantum(parseInt(e.target.value) || 1)}
                className="h-8 w-24 font-mono text-sm"
                data-testid="input-quantum"
              />
              <span className="text-xs text-muted-foreground">units</span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Process Data</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadExample}
              className="h-7 text-xs gap-1.5"
              data-testid="button-load-example"
            >
              <Lightbulb className="w-3 h-3" />
              Load Example
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ProcessInputTable processes={processes} onChange={setProcesses} />
        </CardContent>
      </Card>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm" data-testid="text-error">
          {error}
        </div>
      )}

      <Button
        size="lg"
        onClick={handleSolve}
        disabled={solving}
        className="w-full gap-2 h-11 text-base font-semibold"
        data-testid="button-solve"
      >
        {solving ? (
          <>
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Calculating...
          </>
        ) : (
          <>
            <Play className="w-4 h-4" />
            Solve
          </>
        )}
      </Button>
    </div>
  );
}
