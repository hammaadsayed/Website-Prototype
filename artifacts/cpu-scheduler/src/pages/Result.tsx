import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, RotateCcw, Home, BookOpen, TableIcon, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Algorithm, Process, ScheduleResult } from "@/lib/scheduling";
import GanttChart from "@/components/GanttChart";
import ResultTable from "@/components/ResultTable";
import StepByStep from "@/components/StepByStep";

interface StoredResult {
  algorithm: Algorithm;
  processes: Process[];
  quantum: number;
  result: ScheduleResult;
  id: string;
}

const algoLabel: Record<Algorithm, string> = {
  FCFS: "First Come First Serve",
  SJF: "Shortest Job First",
  RR: "Round Robin",
};

const algoBadgeColor: Record<Algorithm, string> = {
  FCFS: "bg-blue-500",
  SJF: "bg-emerald-500",
  RR: "bg-violet-500",
};

export default function Result() {
  const [, setLocation] = useLocation();
  const [data, setData] = useState<StoredResult | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("cpu-solver-last-result");
    if (!saved) {
      setLocation("/solve");
      return;
    }
    try {
      setData(JSON.parse(saved));
    } catch {
      setLocation("/solve");
    }
  }, [setLocation]);

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const { algorithm, processes, quantum, result } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/solve")}
            className="h-8 w-8"
            data-testid="button-back-to-solve"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold">Results</h1>
              <Badge className={`${algoBadgeColor[algorithm]} text-white text-xs`}>
                {algorithm}{algorithm === "RR" ? ` (Q=${quantum})` : ""}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{algoLabel[algorithm]} — {processes.length} process{processes.length !== 1 ? "es" : ""}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/solve")}
            className="gap-1.5"
            data-testid="button-edit-input"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Edit & Recalculate
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="gap-1.5"
            data-testid="button-go-home"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Avg Completion Time", value: (result.results.reduce((s, r) => s + r.ct, 0) / result.results.length).toFixed(2) },
          { label: "Avg Turnaround Time", value: result.avgTAT.toFixed(2) },
          { label: "Avg Waiting Time", value: result.avgWT.toFixed(2) },
        ].map(({ label, value }) => (
          <Card key={label} className="text-center">
            <CardContent className="pt-4 pb-3">
              <div className="text-2xl font-bold text-primary font-mono">{value}</div>
              <div className="text-xs text-muted-foreground mt-1">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <BarChart2 className="w-3.5 h-3.5" />
            Gantt Chart
          </CardTitle>
        </CardHeader>
        <CardContent>
          <GanttChart blocks={result.gantt} processes={processes} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <TableIcon className="w-3.5 h-3.5" />
            Process Metrics Table
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResultTable results={result.results} processes={processes} />
          <div className="mt-3 text-xs text-muted-foreground space-y-1 font-mono">
            <div>AT = Arrival Time | BT = Burst Time | CT = Completion Time</div>
            <div>TAT = CT - AT | WT = TAT - BT | RT = First CPU Start - AT</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5" />
            Step-by-Step Solution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StepByStep steps={result.steps} />
        </CardContent>
      </Card>

      <div className="flex gap-3 pt-2">
        <Button
          onClick={() => setLocation("/solve")}
          className="gap-2"
          data-testid="button-recalculate"
        >
          <RotateCcw className="w-4 h-4" />
          Try Another Algorithm
        </Button>
        <Button
          variant="outline"
          onClick={() => setLocation("/")}
          className="gap-2"
          data-testid="button-back-home"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </Button>
      </div>
    </div>
  );
}
