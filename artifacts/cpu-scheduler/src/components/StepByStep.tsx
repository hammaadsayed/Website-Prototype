import { Terminal } from "lucide-react";

interface StepByStepProps {
  steps: string[];
}

export default function StepByStep({ steps }: StepByStepProps) {
  return (
    <div className="rounded-lg border border-border bg-muted/30 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border bg-muted/50">
        <Terminal className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Step-by-Step Solution</span>
      </div>
      <div className="p-4 font-mono text-sm leading-relaxed space-y-0.5 max-h-96 overflow-y-auto">
        {steps.map((step, i) => {
          if (step === "") return <div key={i} className="h-2" />;
          const isFormula = step.startsWith("Formulas:");
          const isMain = !step.startsWith(" ") && !isFormula;
          return (
            <div
              key={i}
              className={`${
                isFormula
                  ? "mt-2 px-3 py-2 bg-primary/10 rounded text-primary text-xs font-semibold"
                  : isMain
                  ? "text-foreground"
                  : "text-muted-foreground pl-4 text-xs"
              }`}
            >
              {step}
            </div>
          );
        })}
      </div>
    </div>
  );
}
