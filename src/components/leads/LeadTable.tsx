"use client";

import { useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
} from "@tanstack/react-table";
import { ScoreBadge } from "@/components/leads/ScoreBadge";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type LeadRow = {
  id: string;
  serialNo: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  linkedinUrl?: string | null;
  twitterUrl?: string | null;
  website?: string | null;
  location?: string | null;
  currentStatus?: string | null;
  whatTheyAreLookingFor?: string | null;
  courseMatch?: { name: string } | null;
  aiScore?: number | null;
  source: string;
  sourceUrl?: string | null;
  emailStatus: string;
  phoneStatus: string;
  pipelineStage: string;
  nextFollowUpAt?: string | Date | null;
  lastContactedAt?: string | Date | null;
  createdAt: string | Date;
  buyingIntentSignalsJson?: unknown;
};

const columnHelper = createColumnHelper<LeadRow>();

export function LeadTable({
  leads,
  selectedId,
  onSelect,
}: {
  leads: LeadRow[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}) {
  const columns = useMemo(
    () => [
      columnHelper.accessor("serialNo", { header: "#", size: 50 }),
      columnHelper.accessor("aiScore", {
        header: "Score",
        cell: (info) => <ScoreBadge score={info.getValue()} />,
      }),
      columnHelper.accessor("name", { header: "Name" }),
      columnHelper.accessor("phone", { header: "Phone", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("email", { header: "Email", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("linkedinUrl", {
        header: "LinkedIn",
        cell: (i) => (i.getValue() ? "Yes" : "—"),
      }),
      columnHelper.accessor("location", { header: "Location", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("currentStatus", { header: "Status", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("courseMatch", {
        header: "Course Match",
        cell: (i) => i.getValue()?.name || "—",
      }),
      columnHelper.accessor("pipelineStage", { header: "Pipeline" }),
      columnHelper.accessor("nextFollowUpAt", {
        header: "Follow-up",
        cell: (i) => formatDate(i.getValue()),
      }),
      columnHelper.accessor("source", { header: "Source" }),
    ],
    []
  );

  const table = useReactTable({
    data: leads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-auto rounded-lg border border-white/10">
      <table className="w-full min-w-[1200px] text-left text-xs">
        <thead className="sticky top-0 bg-[#141b2d] text-muted-foreground">
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="border-b border-white/10">
              {headerGroup.headers.map((header) => (
                <th key={header.id} className="px-3 py-2 font-medium">
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              onClick={() => onSelect(row.original.id)}
              className={cn(
                "table-row-alt table-row-hover cursor-pointer border-b border-white/5 transition-colors",
                selectedId === row.original.id && "selected-row"
              )}
            >
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id} className="px-3 py-2.5">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
