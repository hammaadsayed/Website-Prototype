import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { History as HistoryIcon, Trash2, ArrowRight, Clock, Cpu } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const algoBadgeColor: Record<Algorithm, string> = {
  FCFS: "bg-blue-500",
  SJF: "bg-emerald-500",
  RR: "bg-violet-500",
};

export default function History() {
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

  const clearHistory = () => {
    localStorage.removeItem("cpu-solver-history");
    setHistory([]);
  };

  const loadEntry = (entry: HistoryEntry) => {
    const stored = localStorage.getItem(`cpu-solver-result-${entry.id}`);
    if (stored) {
      localStorage.setItem("cpu-solver-last-result", stored);
      setLocation("/result");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <HistoryIcon className="w-4 h-4 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold">History</h1>
            <p className="text-sm text-muted-foreground">{history.length} saved solve{history.length !== 1 ? "s" : ""}</p>
          </div>
        </div>
        {history.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearHistory}
            className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30"
            data-testid="button-clear-all"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground">No history yet. Solve a problem to see it here.</p>
          <Button onClick={() => setLocation("/")} size="sm" className="gap-2">
            <Cpu className="w-3.5 h-3.5" />
            Start Solving
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {history.map(entry => (
            <button
              key={entry.id}
              onClick={() => loadEntry(entry)}
              className="w-full text-left px-4 py-4 rounded-lg border border-border hover:bg-muted/40 hover:border-primary/30 transition-all flex items-center justify-between gap-4 group"
              data-testid={`button-history-entry-${entry.id}`}
            >
              <div className="flex items-center gap-3">
                <Badge className={`${algoBadgeColor[entry.algorithm]} text-white text-xs`}>
                  {entry.algorithm}
                </Badge>
                <div>
                  <div className="text-sm font-medium">{entry.processCount} processes</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(entry.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Avg WT</div>
                  <div className="font-mono font-semibold">{entry.avgWT.toFixed(2)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Avg TAT</div>
                  <div className="font-mono font-semibold">{entry.avgTAT.toFixed(2)}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
