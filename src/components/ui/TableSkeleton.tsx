'use client';

interface TableSkeletonProps {
  /** Number of columns */
  cols: number;
  /** Number of skeleton rows (default 10) */
  rows?: number;
}

export function TableSkeleton({ cols, rows = 10 }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="px-6 py-4">
              <div
                className="h-4 bg-gray-200 rounded animate-pulse"
                style={{
                  width: j === 0 ? '60%' : j === cols - 1 ? '80px' : '40%',
                  maxWidth: j === cols - 1 ? 80 : undefined,
                }}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
