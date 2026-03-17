import { ArrowUpDown, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";

interface BomForMrp {
  bom_id: string;
  sales_id: string;
  customer_name: string;
  company_name: string;
  so_date: string;
  order_date: string;
  products_count: number;
  allocated_items: number;
  pending_items: number;
  partially_allocated_items: number;
  total_items: number;
}

export const columns = (_onEditClick: (vendor_id: string) => void, onDeleteClick: (vendor_id: string) => void) => {
  return [
    {
      id: "bom_id",
      accessorKey: "bom_id",
      accessorFn: (row) => row.bom_id || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          BOM ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="font-semibold text-gray-700">{row.getValue("bom_id")}</span>
        </div>
      ),
    },
    {
      id: "sales_id",
      accessorKey: "sales_id",
      accessorFn: (row) => row.sales_id || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Sales Order ID
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <span className="font-semibold text-gray-700">{row.getValue("sales_id")}</span>
        </div>
      ),
    },
    {
      id: "customer_name",
      accessorKey: "customer_name",
      accessorFn: (row) => row.customer_name || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          Customer Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className="font-semibold text-gray-700">{row.getValue("customer_name")}</span>
        </div>
      ),
    },
    {
      id: "company_name",
      accessorKey: "company_name",
      accessorFn: (row) => row.company_name || "",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          Company Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <span className="font-semibold text-gray-700">{row.getValue("company_name")}</span>
        </div>
      ),
    },
    {
      id: "order_date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Order Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      accessorKey: "order_date",
      accessorFn: (row) => row.order_date || "",
      cell: ({ row }) => {
        const date = new Date(row.original.order_date);
        return (
          <div className="flex items-center">
            <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="font-semibold text-gray-700">{date.toLocaleDateString()}</span>
          </div>
        );
      },
    },
    {
      id: "products_count",
      accessorKey: "products_count",
      accessorFn: (row) => row.products_count || 0,
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          Products
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center">
          <svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <span className="font-semibold text-gray-700">{row.getValue("products_count")}</span>
        </div>
      ),
    },
    {
      id: "allocation_status",
      header: () => (
        <div className="flex items-center gap-2 font-semibold text-gray-700">
          <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Allocation Status
        </div>
      ),
      cell: ({ row }) => {
        const { allocated_items, partially_allocated_items, total_items } = row.original;
        
        if (allocated_items === total_items) {
          return <Badge variant="default" className="bg-green-500">Fully Allocated</Badge>;
        } else if (allocated_items > 0 || partially_allocated_items > 0) {
          return <Badge variant="secondary" className="bg-yellow-500">Partially Allocated</Badge>;
        } else {
          return <Badge variant="destructive">Pending</Badge>;
        }
      },
    },
    {
      id: "actions",
      header: () => (
        <div className="flex items-center justify-center gap-2 font-semibold text-gray-700">
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
          </svg>
          Actions
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex justify-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => _onEditClick(row.original.bom_id)}
            className="bg-blue-50 border-blue-200 text-gray-700 hover:bg-blue-100 hover:border-blue-300 transition-colors"
          >
            <Eye size={16} className="mr-1" />
            View
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onDeleteClick(row.original.bom_id)}
            className="bg-red-50 border-red-200 text-gray-700 hover:bg-red-100 hover:border-red-300 transition-colors"
          >
            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<BomForMrp, unknown>[];
};
