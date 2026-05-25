import { cn } from "@/utils/cn";

interface TableProps {
  children: React.ReactNode;
  className?: string;
}

function Table({ children, className }: TableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
      <table className={cn("min-w-full divide-y divide-gray-200 dark:divide-gray-700", className)}>
        {children}
      </table>
    </div>
  );
}

function TableHead({ children, className }: TableProps) {
  return (
    <thead className={cn("bg-gray-50 dark:bg-gray-800", className)}>
      {children}
    </thead>
  );
}

function TableBody({ children, className }: TableProps) {
  return (
    <tbody className={cn("divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900", className)}>
      {children}
    </tbody>
  );
}

function TableRow({ children, className }: TableProps) {
  return <tr className={cn("hover:bg-gray-50 dark:hover:bg-gray-800/50", className)}>{children}</tr>;
}

function TableHeaderCell({ children, className }: TableProps) {
  return (
    <th className={cn("px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400", className)}>
      {children}
    </th>
  );
}

function TableCell({ children, className }: TableProps) {
  return <td className={cn("px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200", className)}>{children}</td>;
}

export { Table, TableHead, TableBody, TableRow, TableHeaderCell, TableCell };
