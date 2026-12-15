import React from 'react';

interface DataTableProps {
  headers: string[];
  children: React.ReactNode;
  caption?: string;
}

/**
 * Khung bảng chuẩn cho lý thuyết & bảng tham khảo:
 * luôn cuộn ngang bên trong khung trên mobile (375px), không làm tràn cả trang.
 */
export function DataTable({ headers, children, caption }: DataTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)]">
      <table className="min-w-full border-collapse text-left text-sm sm:text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-primary)]">
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                scope="col"
                className="border-b border-[var(--border-strong)] px-3.5 py-2.5 text-xs sm:text-sm font-bold uppercase tracking-wide whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-default)]">{children}</tbody>
      </table>
    </div>
  );
}
