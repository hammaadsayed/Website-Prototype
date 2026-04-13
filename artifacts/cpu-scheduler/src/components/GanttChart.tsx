import { GanttBlock, Process, getProcessColor } from "@/lib/scheduling";

interface GanttChartProps {
  blocks: GanttBlock[];
  processes: Process[];
}

export default function GanttChart({ blocks, processes }: GanttChartProps) {
  if (blocks.length === 0) return null;

  const totalTime = blocks[blocks.length - 1].end;
  const startTime = blocks[0].start;
  const duration = totalTime - startTime;

  const timeMarkers: number[] = [];
  for (const b of blocks) {
    if (!timeMarkers.includes(b.start)) timeMarkers.push(b.start);
    if (!timeMarkers.includes(b.end)) timeMarkers.push(b.end);
  }
  timeMarkers.sort((a, b) => a - b);

  return (
    <div className="overflow-x-auto">
      <div className="min-w-max">
        <div className="flex h-12 rounded-lg overflow-hidden border border-border shadow-sm" style={{ minWidth: "400px" }}>
          {blocks.map((block, i) => {
            const width = ((block.end - block.start) / duration) * 100;
            const color = block.isIdle ? "#9ca3af" : getProcessColor(block.processId, processes);
            return (
              <div
                key={i}
                className="relative flex items-center justify-center text-xs font-semibold transition-all duration-300 hover:brightness-110 group"
                style={{
                  width: `${width}%`,
                  minWidth: "28px",
                  backgroundColor: color,
                  color: block.isIdle ? "#fff" : "rgba(255,255,255,0.95)",
                }}
                title={`${block.processId}: t=${block.start} → t=${block.end} (${block.end - block.start} unit${block.end - block.start !== 1 ? "s" : ""})`}
              >
                <span className="truncate px-1 drop-shadow-sm" style={{ fontFamily: "var(--font-mono)" }}>
                  {block.processId}
                </span>
                <div className="absolute -bottom-6 left-0 w-px h-3 bg-border" />
              </div>
            );
          })}
        </div>

        <div className="flex relative mt-2 text-xs font-mono text-muted-foreground">
          {timeMarkers.map((t, i) => {
            const left = ((t - startTime) / duration) * 100;
            return (
              <div
                key={i}
                className="absolute flex flex-col items-center"
                style={{ left: `${left}%`, transform: "translateX(-50%)" }}
              >
                <span>{t}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          {processes.map(p => (
            <div key={p.id} className="flex items-center gap-1.5 text-xs">
              <div
                className="w-3 h-3 rounded-sm flex-shrink-0"
                style={{ backgroundColor: getProcessColor(p.id, processes) }}
              />
              <span className="font-mono font-medium">{p.id}</span>
            </div>
          ))}
          <div className="flex items-center gap-1.5 text-xs">
            <div className="w-3 h-3 rounded-sm flex-shrink-0 bg-gray-400" />
            <span className="font-mono font-medium">Idle</span>
          </div>
        </div>
      </div>
    </div>
  );
}
