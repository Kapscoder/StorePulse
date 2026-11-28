import React from 'react';

export type SortOrder = 'asc' | 'desc';

export interface Column<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  onSort?: (key: string, order: SortOrder) => void;
  sortKey?: string;
  sortOrder?: SortOrder;
}

function SortableTable<T extends { id: string }>({ columns, data, onSort, sortKey, sortOrder }: Props<T>) {
  const handleSort = (key: string) => {
    if (!onSort) return;
    const newOrder: SortOrder = sortKey === key && sortOrder === 'asc' ? 'desc' : 'asc';
    onSort(key, newOrder);
  };

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50/80">
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 ${
                  col.sortable ? 'cursor-pointer select-none hover:bg-slate-100/80 hover:text-slate-700 transition-colors' : ''
                }`}
                onClick={() => col.sortable && handleSort(String(col.key))}
              >
                <div className="inline-flex items-center gap-1.5">
                  <span>{col.label}</span>
                  {col.sortable && (
                    <span className={`text-xs ${sortKey === String(col.key) ? 'text-indigo-600 font-bold' : 'text-slate-300'}`}>
                      {sortKey === String(col.key) ? (sortOrder === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-12 text-slate-400">
                <div className="text-sm font-medium text-slate-500">No records found</div>
                <div className="text-xs text-slate-400 mt-1">Try adjusting your filters or adding a new entry</div>
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                {columns.map((col) => (
                  <td key={String(col.key)} className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                    {col.render ? col.render(row) : (String((row as any)[col.key] ?? '') || '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default SortableTable;
