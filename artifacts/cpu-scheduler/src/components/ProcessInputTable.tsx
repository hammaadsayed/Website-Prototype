import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Process } from "@/lib/scheduling";

interface ProcessInputTableProps {
  processes: Process[];
  onChange: (processes: Process[]) => void;
}

export default function ProcessInputTable({ processes, onChange }: ProcessInputTableProps) {
  const update = (idx: number, field: keyof Process, value: string) => {
    const updated = processes.map((p, i) =>
      i === idx ? { ...p, [field]: field === "id" ? value : parseInt(value) || 0 } : p
    );
    onChange(updated);
  };

  const addProcess = () => {
    const nextNum = processes.length + 1;
    onChange([...processes, { id: `P${nextNum}`, at: 0, bt: 1 }]);
  };

  const removeProcess = (idx: number) => {
    if (processes.length <= 1) return;
    onChange(processes.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/60 text-muted-foreground text-xs uppercase tracking-wide">
              <th className="px-4 py-3 text-left font-semibold w-24">Process</th>
              <th className="px-4 py-3 text-left font-semibold">Arrival Time</th>
              <th className="px-4 py-3 text-left font-semibold">Burst Time</th>
              <th className="px-4 py-3 text-left font-semibold w-16"></th>
            </tr>
          </thead>
          <tbody>
            {processes.map((p, i) => (
              <tr key={i} className={`border-t border-border ${i % 2 === 0 ? "" : "bg-muted/10"}`}>
                <td className="px-3 py-2">
                  <Input
                    value={p.id}
                    onChange={e => update(i, "id", e.target.value)}
                    className="h-8 font-mono text-sm w-20 text-center"
                    data-testid={`input-process-id-${i}`}
                  />
                </td>
                <td className="px-3 py-2">
                  <Input
                    type="number"
                    min={0}
                    value={p.at}
                    onChange={e => update(i, "at", e.target.value)}
                    className="h-8 font-mono text-sm w-28"
                    data-testid={`input-arrival-time-${i}`}
                  />
                </td>
                <td className="px-3 py-2">
                  <Input
                    type="number"
                    min={1}
                    value={p.bt}
                    onChange={e => update(i, "bt", e.target.value)}
                    className="h-8 font-mono text-sm w-28"
                    data-testid={`input-burst-time-${i}`}
                  />
                </td>
                <td className="px-3 py-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeProcess(i)}
                    disabled={processes.length <= 1}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    data-testid={`button-remove-process-${i}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={addProcess}
        className="gap-2"
        data-testid="button-add-process"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Process
      </Button>
    </div>
  );
}
