import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { Cpu, Play, Clock, BarChart2, Zap, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Algorithm } from "@/lib/scheduling";

interface HistoryEntry {
  id: string;
  algorithm: Algorithm;
  processCount: number;
  avgWT: number;
  avgTAT: number;
  timestamp: number;
}

const algorithmInfo = {
  FCFS: {
    name: "First Come First Serve",
    short: "FCFS",
    description: "Non-preemptive. Processes are served in the order they arrive. Simple but may cause long waiting times for short processes.",
    color: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    badge: "bg-blue-500",
  },
  SJF: {
    name: "Shortest Job First",
    short: "SJF",
    description: "Non-preemptive. Selects the process with the shortest burst time. Minimizes average waiting time but can starve long processes.",
    color: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    badge: "bg-emerald-500",
  },
  RR: {
    name: "Round Robin",
    short: "RR",
    description: "Preemptive. Each process gets a fixed time quantum. Fair allocation with good response time but higher overhead.",
    color: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-200 dark:border-violet-800",
    badge: "bg-violet-500",
  },
} as const;

export default function Home() {
  const [, setLocation] = useLocation();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("cpu-solver-history");
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch {}
    }
  }, []);

  const handleSelect = (algo: Algorithm) => {
    localStorage.setItem("cpu-solver-algorithm", algo);
    setLocation("/solve");
  };

  const clearHistory = () => {
    localStorage.removeItem("cpu-solver-history");
    setHistory([]);
  };

  const loadHistory = (entry: HistoryEntry) => {
    localStorage.setItem("cpu-solver-algorithm", entry.algorithm);
    const stored = localStorage.getItem(`cpu-solver-result-${entry.id}`);
    if (stored) {
      localStorage.setItem("cpu-solver-last-result", stored);
      setLocation("/result");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-2">
          <Zap className="w-3 h-3" />
          OS CPU Scheduling Solver
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Solve CPU Scheduling<br className="hidden sm:block" /> Problems Instantly
        </h1>
        <p className="text-muted-foreground max-w-lg mx-auto leading-relaxed">
          Input process data and get complete step-by-step solutions with Gantt charts, tables, and exam-ready calculations.
        </p>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">Choose an Algorithm</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(Object.keys(algorithmInfo) as Algorithm[]).map(algo => {
            const info = algorithmInfo[algo];
            return (
              <Card
                key={algo}
                className={`border cursor-pointer transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${info.color}`}
                onClick={() => handleSelect(algo)}
                data-testid={`card-algorithm-${algo}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge className={`${info.badge} text-white text-xs px-2 py-0.5 rounded-md`}>
                      {info.short}
                    </Badge>
                  </div>
                  <CardTitle className="text-base mt-2">{info.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-xs leading-relaxed">
                    {info.description}
                  </CardDescription>
                  <Button
                    size="sm"
                    className="mt-4 w-full gap-2"
                    onClick={() => handleSelect(algo)}
                    data-testid={`button-solve-${algo}`}
                  >
                    <Play className="w-3 h-3" />
                    Start Solving
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 py-4 border-y border-border">
        {[
          { icon: Cpu, label: "Algorithms", value: "3" },
          { icon: BarChart2, label: "Gantt Charts", value: "Visual" },
          { icon: Clock, label: "Step-by-Step", value: "Detailed" },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="text-center space-y-1">
            <div className="flex justify-center">
              <Icon className="w-5 h-5 text-primary" />
            </div>
            <div className="text-lg font-bold">{value}</div>
            <div className="text-xs text-muted-foreground">{label}</div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recent History</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={clearHistory}
              className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1.5"
              data-testid="button-clear-history"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </Button>
          </div>
          <div className="space-y-2">
            {history.slice(0, 5).map(entry => (
              <button
                key={entry.id}
                onClick={() => loadHistory(entry)}
                className="w-full text-left px-4 py-3 rounded-lg border border-border hover:bg-muted/50 transition-colors flex items-center justify-between gap-4"
                data-testid={`button-history-${entry.id}`}
              >
                <div className="flex items-center gap-3">
                  <Badge variant="outline" className="text-xs font-mono">{entry.algorithm}</Badge>
                  <span className="text-sm">{entry.processCount} processes</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Avg WT: <strong className="text-foreground">{entry.avgWT.toFixed(2)}</strong></span>
                  <span>{new Date(entry.timestamp).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
