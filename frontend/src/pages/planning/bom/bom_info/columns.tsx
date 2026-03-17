import { ArrowUpDown, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";
import { BOMItem } from "@/types/planning_bom";

export const columns = (_onEditClick: (id: string) => void, onDeleteClick: (id: string) => void, _onAddClick: (id: string) => void) => {
    return [
        {
            id: "index",
            header: "Id",
            cell: ({ row }) => row.index + 1,
        },
        // {
        //     id: "type",
        //     accessorKey: "type",
        //     header: ({ column }) => (
        //         <Button
        //             variant="ghost"
        //             className="p-0 py-0"
        //             onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        //         >
        //             Type
        //             <ArrowUpDown className="ml-2 h-4 w-4" />
        //         </Button>
        //     ),
        // },
        {
            id: "name",
            accessorKey: "name",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    className="p-0 py-0"
                    onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                    Name
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
            ),
        },

        {
            id: "actions",
            header: "Actions",
            cell: ({ row }) => (
                <div className="text-right flex justify-end gap-2">
                    {/* <Button variant="outline" size={"sm"} onClick={() => onAddClick(String(row.original.item_id))}>
                        Add BOM
                    </Button> */}
                    {/* <Button variant="outline" size={"sm"} onClick={() => onEditClick(String(row.original.item_id))}>
                        Edit
                    </Button> */}
                    <Button variant="outline" size="sm" onClick={() => onDeleteClick(String(row.original.item_id))}>
                        <Trash2 size={16} color="red" />
                    </Button>
                </div>
            ),
        },
    ] as ColumnDef<BOMItem>[];
};
