"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type EducationLevel = "SMP" | "SMA/SMK" | "D3" | "S1" | "S2";

type LevelSelectProps = {
  level: EducationLevel;
  onChange: (level: EducationLevel) => void;
};

export function LevelSelect({ level, onChange }: LevelSelectProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="level-select">Jenjang (opsional)</Label>
      <Select
        id="level-select"
        value={level}
        onValueChange={(v) => onChange((v ?? level) as EducationLevel)}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Pilih jenjang" />
        </SelectTrigger>
        <SelectContent>
          <SelectLabel>Jenjang pendidikan</SelectLabel>
          <SelectItem value="SMP">SMP</SelectItem>
          <SelectItem value="SMA/SMK">SMA / SMK</SelectItem>
          <SelectItem value="D3">D3</SelectItem>
          <SelectItem value="S1">S1</SelectItem>
          <SelectItem value="S2">S2</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
