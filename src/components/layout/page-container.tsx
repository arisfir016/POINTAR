import { cn } from "@/lib/utils";

type PageContainerProps = {
  children: React.ReactNode;
  size?: "read" | "wide";
  className?: string;
};

export function PageContainer({ children, size = "read", className }: PageContainerProps) {
  const maxWidth = size === "wide" ? "max-w-6xl" : "max-w-3xl";

  return (
    <div className={cn("mx-auto w-full px-4 sm:px-6", maxWidth, className)}>{children}</div>
  );
}
