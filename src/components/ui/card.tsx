import { cn } from "@/utils/cn";

interface CardProps {
  className?: string;
  children: React.ReactNode;
}

function Card({ className, children }: CardProps) {
  return (
    <div className={cn("rounded-xl border bg-white p-6 shadow-sm dark:bg-gray-800 dark:border-gray-700", className)}>
      {children}
    </div>
  );
}

function CardHeader({ className, children }: CardProps) {
  return <div className={cn("mb-4", className)}>{children}</div>;
}

function CardTitle({ className, children }: CardProps) {
  return <h3 className={cn("text-lg font-semibold text-gray-900 dark:text-white", className)}>{children}</h3>;
}

function CardContent({ className, children }: CardProps) {
  return <div className={cn(className)}>{children}</div>;
}

export { Card, CardHeader, CardTitle, CardContent };
