type EmptyStateProps = {
  title: string;
  description: string;
  action?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center justify-center gap-4 py-12 text-center">
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
      {action && (
        <div className="mt-4 flex gap-2">
          {action.href && <a href={action.href} className="text-primary underline underline-offset-4 hover:text-primary/80">{action.label}</a>}
          {action.onClick && <button onClick={action.onClick} className="px-3 py-1.5 rounded-md border border-primary text-sm font-medium text-primary hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:ring-2 focus-visible:ring-primary/50">{action.label}</button>}
        </div>
      )}
    </section>
  );
}
