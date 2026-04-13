import { ProcessResult, Process, getProcessColor } from "@/lib/scheduling";

interface ResultTableProps {
  results: ProcessResult[];
  processes: Process[];
}

export default function ResultTable({ results, processes }: ResultTableProps) {
  const avgTAT = results.reduce((s, r) => s + r.tat, 0) / results.length;
  const avgWT = results.reduce((s, r) => s + r.wt, 0) / results.length;
  const avgRT = results.reduce((s, r) => s + r.rt, 0) / results.length;

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-muted/60 text-muted-foreground text-xs uppercase tracking-wide">
            <th className="px-4 py-3 text-left font-semibold">Process</th>
            <th className="px-4 py-3 text-center font-semibold">AT</th>
            <th className="px-4 py-3 text-center font-semibold">BT</th>
            <th className="px-4 py-3 text-center font-semibold">CT</th>
            <th className="px-4 py-3 text-center font-semibold">TAT</th>
            <th className="px-4 py-3 text-center font-semibold">WT</th>
            <th className="px-4 py-3 text-center font-semibold">RT</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => (
            <tr
              key={r.id}
              className={`border-t border-border transition-colors hover:bg-muted/30 ${i % 2 === 0 ? "" : "bg-muted/10"}`}
              data-testid={`row-process-${r.id}`}
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: getProcessColor(r.id, processes) }}
                  />
                  <span className="font-mono font-semibold">{r.id}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-center font-mono">{r.at}</td>
              <td className="px-4 py-3 text-center font-mono">{r.bt}</td>
              <td className="px-4 py-3 text-center font-mono font-semibold text-primary">{r.ct}</td>
              <td className="px-4 py-3 text-center font-mono">{r.tat}</td>
              <td className="px-4 py-3 text-center font-mono">{r.wt}</td>
              <td className="px-4 py-3 text-center font-mono">{r.rt}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-border bg-muted/40 text-muted-foreground text-xs font-semibold">
            <td className="px-4 py-3 uppercase tracking-wide">Average</td>
            <td className="px-4 py-3 text-center">—</td>
            <td className="px-4 py-3 text-center">—</td>
            <td className="px-4 py-3 text-center">—</td>
            <td className="px-4 py-3 text-center font-mono">{avgTAT.toFixed(2)}</td>
            <td className="px-4 py-3 text-center font-mono">{avgWT.toFixed(2)}</td>
            <td className="px-4 py-3 text-center font-mono">{avgRT.toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
