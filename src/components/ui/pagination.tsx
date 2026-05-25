"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-3 sm:px-6 py-3">
      <div className="text-xs sm:text-sm text-gray-700 dark:text-gray-400 order-2 sm:order-1">
        Page {currentPage} of {totalPages}
      </div>
      <div className="flex items-center gap-1 sm:gap-2 order-1 sm:order-2 w-full sm:w-auto justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px]"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {/* Desktop: full pagination */}
        <div className="hidden sm:flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
            .map((p, idx, arr) => (
              <span key={p} className="flex items-center">
                {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-gray-400 text-xs">...</span>}
                <Button
                  variant={p === currentPage ? "primary" : "outline"}
                  size="sm"
                  onClick={() => onPageChange(p)}
                  className="min-w-[32px]"
                >
                  {p}
                </Button>
              </span>
            ))}
        </div>

        {/* Mobile: compact indicator */}
        <span className="sm:hidden text-xs font-medium text-gray-700 dark:text-gray-400 px-2">
          {currentPage} / {totalPages}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="min-h-[36px] min-w-[36px] sm:min-h-[32px] sm:min-w-[32px]"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
