import * as React from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface MetricSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  icon?: React.ReactNode;
  formatValue?: (val: number) => string;
  colorClass?: string;
  description?: string;
}

export function MetricSlider({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
  step = 1,
  icon,
  formatValue = (v) => v.toString(),
  colorClass = "text-primary",
  description
}: MetricSliderProps) {
  return (
    <div className="space-y-4 p-4 rounded-xl border border-border/50 bg-card/50 hover:bg-card hover:shadow-sm transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {icon && <div className={cn("p-2 rounded-lg bg-primary/10", colorClass)}>{icon}</div>}
          <div>
            <Label className="text-base font-semibold">{label}</Label>
            {description && <p className="text-xs text-muted-foreground">{description}</p>}
          </div>
        </div>
        <div className={cn("text-2xl font-bold font-display", colorClass)}>
          {formatValue(value)}
        </div>
      </div>
      
      <div className="px-2 pt-2">
        <Slider
          min={min}
          max={max}
          step={step}
          value={[value]}
          onValueChange={(vals) => onChange(vals[0])}
          className="py-4"
        />
        <div className="flex justify-between mt-1 text-xs text-muted-foreground font-medium">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      </div>
    </div>
  );
}
