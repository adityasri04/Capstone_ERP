import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { WorkOrder } from "@/types/planning_workorder";

export const workorderMainColumns = (onEditClick: (id: string) => void, onDeleteClick: (id: string) => void, onPreviewClick?: (id: string) => void) => [
	{
		id: "woNumber",
		accessorKey: "wo_number",
		header: ({ column }) => (
			<Button
				variant="ghost"
				className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				<svg className="w-4 h-4 mr-2 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
				</svg>
				WO No.
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => (
			<div className="flex items-center">
				<svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
				</svg>
				<span className="font-semibold text-gray-700">{row.getValue("woNumber")}</span>
			</div>
		),
	},
	{
		id: "contractorName",
		accessorKey: "contractor_name",
		header: ({ column }) => (
			<Button
				variant="ghost"
				className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				<svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
				</svg>
				Contractor Name
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => (
			<div className="flex items-center">
				<svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
				</svg>
				<span className="font-semibold text-gray-700">{row.getValue("contractorName")}</span>
			</div>
		),
	},
	{
		id: "status",
		accessorKey: "status",
		header: ({ column }) => (
			<Button
				variant="ghost"
				className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				<svg className="w-4 h-4 mr-2 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				Status
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => (
			<div className="flex items-center">
				<svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
				</svg>
				<span className="font-semibold text-gray-700">{row.getValue("status")}</span>
			</div>
		),
	},
	{
		id: "startDate",
		accessorKey: "start_date",
		header: ({ column }) => (
			<Button
				variant="ghost"
				className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				<svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				Start Date
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row}) => (
			<div className="flex items-center">
				<svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				<span className="font-semibold text-gray-700">{row.getValue("startDate")}</span>
			</div>
		),
	},
	{
		id: "endDate",
		accessorKey: "end_date",
		header: ({ column }) => (
			<Button
				variant="ghost"
				className="p-0 py-0 font-semibold text-gray-700 hover:text-gray-700"
				onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
			>
				<svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				End Date
				<ArrowUpDown className="ml-2 h-4 w-4" />
			</Button>
		),
		cell: ({ row }) => (
			<div className="flex items-center">
				<svg className="w-4 h-4 mr-2 opacity-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
				</svg>
				<span className="font-semibold text-gray-700">{row.getValue("endDate")}</span>
			</div>
		),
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
					size={"sm"}
					onClick={() => onPreviewClick && onPreviewClick(String(row.original.wo_id))}
					className="bg-orange-50 border-orange-200 text-gray-700 hover:bg-orange-100 hover:border-orange-300 transition-colors"
					title="Preview Work Order"
				>
					Preview
				</Button>
				<Button 
					variant="outline" 
					size={"sm"} 
					onClick={() => onEditClick(String(row.original.wo_id))}
					className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300 transition-colors"
				>
					<svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
					</svg>
					Edit
				</Button>
				<Button 
					variant="outline" 
					size="sm" 
					onClick={() => onDeleteClick(String(row.original.wo_id))}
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
] as ColumnDef<WorkOrder>[];
