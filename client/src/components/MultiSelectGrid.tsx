import * as React from "react";
import { Toggle } from "@/components/ui/toggle";
import { Label } from "@/components/ui/label";

interface MultiSelectGridProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  description?: string;
}

export function MultiSelectGrid({
  label,
  options,
  selected,
  onChange,
  description
}: MultiSelectGridProps) {
  
  const toggleOption = (option: string, pressed: boolean) => {
    if (pressed) {
      onChange([...selected, option]);
    } else {
      onChange(selected.filter(i => i !== option));
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-base font-semibold">{label}</Label>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <Toggle
              key={option}
              pressed={isSelected}
              onPressedChange={(pressed) => toggleOption(option, pressed)}
              variant="outline"
              className={`justify-start h-auto py-3 px-4 text-left whitespace-normal ${
                isSelected 
                  ? "bg-primary/10 border-primary/30 text-primary font-medium hover:bg-primary/20 hover:text-primary" 
                  : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
              } transition-all duration-200 rounded-xl`}
            >
              {option}
            </Toggle>
          );
        })}
      </div>
    </div>
  );
}
