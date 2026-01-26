"use client";

import { ChevronDownIcon } from '../Icons';
import { Button } from './NewButton';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({ currentPage, totalPages, onPageChange, className = "" }: PaginationProps) {
  if (totalPages === undefined || totalPages <= 1) return null;

  const getVisiblePages = () => {
    const delta = 2;
    const range: number[] = [];
    const rangeWithDots: (string | number)[] = [];

    // Always add the first page
    rangeWithDots.push(1);
    
    // Determine the start of the middle range
    const start = Math.max(2, currentPage - delta);
    // Determine the end of the middle range
    const end = Math.min(totalPages - 1, currentPage + delta);

    // Add '...' if there's a gap after the first page
    if (start > 2) {
      rangeWithDots.push('...');
    }

    // Add the pages in the middle range
    for (let i = start; i <= end; i++) {
      range.push(i);
    }
    rangeWithDots.push(...range);

    // Add '...' if there's a gap before the last page
    if (end < totalPages - 1) {
      rangeWithDots.push('...');
    }
    
    // Always add the last page if it's not 1
    if (totalPages > 1) {
        // Prevent duplicates if it's already in the range
        if (rangeWithDots[rangeWithDots.length -1] !== totalPages) {
            rangeWithDots.push(totalPages);
        }
    }
    
    // Remove duplicate '...'
    return rangeWithDots.filter((item, index) => item !== '...' || rangeWithDots[index-1] !== '...');
  };


  return (
    <div className={`flex items-center justify-end space-x-2 ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="flex items-center gap-1"
      >
        <ChevronDownIcon className="h-4 w-4 rotate-90" />
        Previous
      </Button>

      <div className="flex items-center space-x-1">
        {getVisiblePages().map((page, index) => (
          <div key={index}>
            {page === '...' ? (
              <span className="px-3 py-2 text-sm text-gray-500">...</span>
            ) : (
              <Button
                variant={currentPage === page ? "default" : "outline"}
                size="sm"
                onClick={() => onPageChange(page as number)}
                className={`w-8 h-8 p-0 ${currentPage === page ? "bg-primary text-white" : ""}`}
              >
                {page}
              </Button>
            )}
          </div>
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="flex items-center gap-1"
      >
        Next
        <ChevronDownIcon className="h-4 w-4 -rotate-90" />
      </Button>
    </div>
  );
} 