"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type AnswerFormProps = {
  questionId: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  submitting: boolean;
  error?: string | null;
};

const MAX = 1500;

export function AnswerForm({ questionId, value, onChange, onSubmit, submitting, error }: AnswerFormProps) {
  const length = value.trim().length;
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <label htmlFor={`answer-${questionId}`} className="text-sm font-medium text-foreground">
        Jawabanmu
      </label>
      <Textarea
        id={`answer-${questionId}`}
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, MAX))}
        maxLength={MAX}
        rows={4}
        placeholder="Tulis penjelasan dengan kalimatmu sendiri."
        disabled={submitting}
        aria-describedby={`answer-count-${questionId}`}
      />
      <div className="flex items-center justify-between gap-2">
        <span id={`answer-count-${questionId}`} className="text-xs text-muted-foreground">
          {value.length}/{MAX} karakter
        </span>
        <Button type="submit" disabled={submitting || length === 0} aria-busy={submitting}>
          {submitting ? "Menilai..." : "Nilai jawabanku"}
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
