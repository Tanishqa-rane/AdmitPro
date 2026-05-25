import { cn } from "@/utils/cn";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-8 sm:py-12 text-center px-4", className)}>
      <div className="mb-3 sm:mb-4 text-gray-400 dark:text-gray-500">
        {icon || <Inbox className="h-10 w-10 sm:h-12 sm:w-12" />}
      </div>
      <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
      {description && <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4 max-w-sm">{description}</p>}
      {action}
    </div>
  );
}
