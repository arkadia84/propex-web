"use client";

interface StatusBadgeProps {
  status: 1 | 2 | 3; // 1: Pending, 2: Success, 3: Failed
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusConfig = {
    1: { text: "Pending", className: "bg-yellow-100 text-yellow-800" },
    2: { text: "Success", className: "bg-green-100 text-green-800" },
    3: { text: "Failed", className: "bg-red-100 text-red-800" },
  };

  const config = statusConfig[status] || statusConfig[1];

  return (
    <div className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.className}`}>
      {config.text}
    </div>
  );
} 