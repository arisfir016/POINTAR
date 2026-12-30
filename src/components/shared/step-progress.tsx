type StepProgressProps = {
  steps: string[];
  currentIndex: number;
};

export function StepProgress({ steps, currentIndex }: StepProgressProps) {
  return (
    <ol className="flex w-full flex-wrap gap-2" aria-live="polite">
      {steps.map((label, i) => (
        <li
          key={i}
          role="button"
          tabIndex={0}
          aria-current={i === currentIndex ? "step" : undefined}
          aria-label={`Langkah ${i + 1}: ${label}`}
          className={`flex-1 h-12 items-center justify-center rounded-md border border-muted bg-background hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-primary/50 transition-colors`}
        >
          {label}
        </li>
      ))}
    </ol>
  );
}
