import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Download, Trash2 } from "lucide-react";
import { DataTablePagination } from "../ui/table-pagination";
import { CSVLink } from "react-csv";
import { Data } from "react-csv/lib/core";
import { formatDate } from "@/lib/utils";
import { useNavigate } from "react-router-dom";

interface BOMMaster {
  id: string;
  name: string;
  [key: string]: any;
}

interface BOMMasterTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  onDelete?: (id: string) => void;
}

export function BOMMasterTable<TData extends BOMMaster, TValue>({
  columns,
  data,
  isLoading = false,
  onDelete,
}: BOMMasterTableProps<TData, TValue>) {
  

  const navigate = useNavigate();

  function filterCsvData(data: any[]) {
    const filteredData = data.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).filter(([_key, value]) => {
          if (typeof value == "string" && value?.match("^[^-]+-[^-]+-[^-]+-[^-]+-[^-]+$")) {
            return false;
          }
          return true;
        }),
      );
      return filtered;
    });

    return filteredData.map((row) => {
      const filtered = Object.fromEntries(
        Object.entries(row).map(([key, value]) => {
          if (
            typeof value == "string" &&
            value?.match(
              "^(-?(?:[1-9][0-9]*)?[0-9]{4})-(1[0-2]|0[1-9])-(3[01]|0[1-9]|[12][0-9])T(2[0-3]|[01][0-9]):([0-5][0-9]):([0-5][0-9])(.[0-9]+)?(Z)?$",
            )
          ) {
            return [key, formatDate(value as string)];
          }
          return [key, value];
        }),
      );
      return filtered;
    });
  }

  // // append an actions column to show Delete button
  // const actionColumn: ColumnDef<any, any> = {
  //   id: "actions",
  //   header: "Actions",
  //   cell: ({ row }) => {
  //     const id = (row.original as any).id;
  //     return (
  //       <div className="flex items-center justify-end gap-2">
  //         <Button
  //           variant={"ghost"}
  //           className="text-red-600 hover:bg-red-50"
  //           onClick={(e) => {
  //             e.stopPropagation();
  //             onDelete && onDelete(id);
  //           }}
  //         >
  //           <Trash2 size={16} />
  //         </Button>
  //       </div>
  //     );
  //   },
  // };

  const fullColumns = [...columns];

  // create a table instance using full columns so pagination/headers match
  const tableWithActions = useReactTable({
    columns: fullColumns as any,
    data,
    enableSorting: true,
    enableMultiRowSelection: false,
    enableRowSelection: true,
    enableFilters: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="pt-6">
      <div className="flex items-center">
        <Input
          placeholder="Search items"
          containerClassName="w-full"
          onChange={(e) => tableWithActions.setGlobalFilter(e.target.value)}
        />

        <CSVLink data={filterCsvData(data as Data)} filename="bom_master_export.csv">
          <Button variant={"outline"} className="ml-4 gap-2 bg-blue-600 text-white hover:bg-blue-700 hover:text-white">
            <Download size={16} />
            Download
          </Button>
        </CSVLink>
        {/* Add button intentionally removed for BOM Master table */}
      </div>

      <div className="mt-8 flex items-start">
        <div className="rounded-md border flex-1 overflow-x-auto">
          <Table>
            <TableHeader>
              {tableWithActions.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id} style={{ width: header.column.getSize() }}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={fullColumns.length} className="h-24 text-center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : tableWithActions.getRowModel().rows?.length ? (
                tableWithActions.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                    {row.getVisibleCells().map((cell, index) => {
                      const isLastCell = index === row.getVisibleCells().length - 1;
                      return (
                        <TableCell
                          key={cell.id}
                          className={isLastCell ? "cursor-default" : "cursor-pointer"}
                          onClick={() => {
                            if (!isLastCell) {
                              const id = (row.original as any).id;
                              navigate(`/planning/bom-master/items`);
                            }
                          }}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={fullColumns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
      <DataTablePagination table={tableWithActions} />
    </div>
  );
}
