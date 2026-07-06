"use client";

import { useMemo } from "react";
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  createColumnHelper,
} from "@tanstack/react-table";
import { ScoreBadge } from "@/components/leads/ScoreBadge";
import { SourceBadge } from "@/components/leads/SourceBadge";
import { LeadActionButtons } from "@/components/leads/LeadActionButtons";
import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export type LeadRow = {
  id: string;
  serialNo: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  linkedinUrl?: string | null;
  location?: string | null;
  currentStatus?: string | null;
  whatTheyAreLookingFor?: string | null;
  courseMatch?: { name: string } | null;
  aiScore?: number | null;
  source: string;
  pipelineStage: string;
  nextFollowUpAt?: string | Date | null;
  createdAt: string | Date;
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
      columnHelper.accessor("serialNo", { header: "#", size: 40 }),
      columnHelper.accessor("aiScore", {
        header: "Score",
        cell: (info) => <ScoreBadge score={info.getValue()} showTier />,
      }),
      columnHelper.accessor("name", {
        header: "Name",
        cell: (info) => (
          <div>
            <div className="font-medium">{info.getValue()}</div>
            <LeadActionButtons
              leadId={info.row.original.id}
              name={info.row.original.name}
              phone={info.row.original.phone}
              compact
            />
          </div>
        ),
      }),
      columnHelper.accessor("phone", { header: "Phone", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("email", { header: "Email", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("location", { header: "Location", cell: (i) => i.getValue() || "—" }),
      columnHelper.accessor("courseMatch", {
        header: "Course",
        cell: (i) => i.getValue()?.name || "—",
      }),
      columnHelper.accessor("pipelineStage", { header: "Pipeline" }),
      columnHelper.accessor("source", {
        header: "Source",
        cell: (i) => <SourceBadge source={i.getValue()} />,
      }),
      columnHelper.accessor("nextFollowUpAt", {
        header: "Follow-up",
        cell: (i) => formatDate(i.getValue()),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: leads,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <div className="hidden overflow-auto rounded-lg border border-white/10 md:block">
        <table className="w-full min-w-[1000px] text-left text-xs">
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
                  <td key={cell.id} className="px-3 py-2.5 align-top">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 md:hidden">
        {leads.map((lead) => (
          <button
            key={lead.id}
            type="button"
            onClick={() => onSelect(lead.id)}
            className={cn(
              "w-full rounded-lg border border-white/10 p-3 text-left",
              selectedId === lead.id && "border-blue-500/50 bg-blue-500/10"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-medium">{lead.name}</div>
                <div className="text-xs text-muted-foreground">{lead.phone || lead.email || "—"}</div>
                <div className="mt-1 flex gap-1">
                  <SourceBadge source={lead.source} />
                </div>
              </div>
              <ScoreBadge score={lead.aiScore} showTier />
            </div>
            <LeadActionButtons leadId={lead.id} name={lead.name} phone={lead.phone} />
          </button>
        ))}
      </div>
    </>
  );
}
