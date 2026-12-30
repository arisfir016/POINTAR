import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

type ErrorStateProps = {
  title: string;
  message: string;
  onRetry?: () => void;
  secondaryAction?: { label: string; onClick: () => void };
};

export function ErrorState({ title, message, onRetry, secondaryAction }: ErrorStateProps) {
  return (
    <div className="flex flex-col gap-3">
      <Alert variant="destructive" className="rounded-lg shadow-1">
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      {(onRetry || secondaryAction) && (
        <div className="flex flex-wrap gap-2">
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 rounded-md border border-primary text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              Coba lagi
            </button>
          )}
          {secondaryAction && (
            <button
              onClick={secondaryAction.onClick}
              className="px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-primary/50"
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
