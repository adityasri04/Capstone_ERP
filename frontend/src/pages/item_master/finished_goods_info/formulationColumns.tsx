import { ArrowUpDown, Trash2, Package, Layers, Wrench, Box, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColumnDef } from "@tanstack/react-table";

// Helper function to map item types to subsection names
const getItemTypeName = (item: any): { name: string; icon: JSX.Element; color: string } => {
  // Check if we have item_type information
  if (item?.item_type) {
    switch (item.item_type) {
      case 1: return { 
        name: "Raw Materials", 
        icon: <Package className="w-4 h-4" />, 
        color: "bg-blue-100 text-blue-800 border border-blue-200" 
      };
      case 2: return { 
        name: "Packing Materials", 
        icon: <Box className="w-4 h-4" />, 
        color: "bg-amber-100 text-amber-800 border border-amber-200" 
      };
      case 3: return { 
        name: "Internal Consumables", 
        icon: <Wrench className="w-4 h-4" />, 
        color: "bg-purple-100 text-purple-800 border border-purple-200" 
      };
      case 4: return { 
        name: "Sub Assembly Goods", 
        icon: <Layers className="w-4 h-4" />, 
        color: "bg-orange-100 text-orange-800 border border-orange-200" 
      };
      case 5: return { 
        name: "Finished Goods", 
        icon: <Package className="w-4 h-4" />, 
        color: "bg-indigo-100 text-indigo-800 border border-indigo-200" 
      };
      case 6: return { 
        name: "Semi Furnished Goods", 
        icon: <Layers className="w-4 h-4" />, 
        color: "bg-teal-100 text-teal-800 border border-teal-200" 
      };
      case 7: return { 
        name: "Packing Materials", 
        icon: <Box className="w-4 h-4" />, 
        color: "bg-amber-100 text-amber-800 border border-amber-200" 
      };
      case 8: return { 
        name: "Packed Goods", 
        icon: <Truck className="w-4 h-4" />, 
        color: "bg-emerald-100 text-emerald-800 border border-emerald-200" 
      };
      default: return { 
        name: "Unknown", 
        icon: <Package className="w-4 h-4" />, 
        color: "bg-gray-100 text-gray-800 border border-gray-200" 
      };
    }
  }
  
  // Check if we have group information
  if (item?.group) {
    return { 
      name: item.group, 
      icon: <Package className="w-4 h-4" />, 
      color: "bg-gray-100 text-gray-800 border border-gray-200" 
    };
  }
  
  // Fallback to legacy logic for backward compatibility
  if (item?.rm_pm_item_id) {
    return { 
      name: "Raw Materials", 
      icon: <Package className="w-4 h-4" />, 
      color: "bg-blue-100 text-blue-800 border border-blue-200" 
    };
  }
  
  return { 
    name: "Unknown", 
    icon: <Package className="w-4 h-4" />, 
    color: "bg-gray-100 text-gray-800 border border-gray-200" 
  };
};

export const formulationColumns = (onDeleteClick: (id: string) => void) => {
  return [
    {
      id: "index",
      header: () => (
        <div className="flex items-center space-x-2 py-2">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          <span className="font-semibold text-gray-700">#</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
            <span className="text-sm font-semibold text-indigo-700">{row.index + 1}</span>
          </div>
        </div>
      ),
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-2 hover:bg-transparent font-semibold text-gray-700 text-left justify-start"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
            <span>Component Name</span>
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      ),
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
          <span className="font-medium text-gray-900">{row.original.name || "Unnamed Component"}</span>
        </div>
      ),
    },
    {
      id: "amount",
      accessorKey: "quantitly_in_product",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-2 hover:bg-transparent font-semibold text-gray-700 text-left justify-start"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
            <span>Quantity</span>
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const quantity = row.original.quantitly_in_product ?? row.getValue("amount");
        return (
          <div className="flex items-center space-x-2">
            <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full border border-green-200">
              <span className="font-semibold text-sm">{quantity || "0"}</span>
            </div>
          </div>
        );
      },
    },
    {
      id: "group",
      header: ({ column }) => (
        <Button
          variant="ghost"
          className="p-0 py-2 hover:bg-transparent font-semibold text-gray-700 text-left justify-start"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
            <span>Category</span>
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </div>
        </Button>
      ),
      cell: ({ row }) => {
        const itemType = getItemTypeName(row.original);
        return (
          <div className="flex items-center space-x-2">
            <div className={`flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${itemType.color}`}>
              {itemType.icon}
              <span>{itemType.name}</span>
            </div>
          </div>
        );
      },
    },
    
    
    {
      id: "actions",
      header: () => (
        <div className="flex items-center space-x-2 py-2">
          <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
          <span className="font-semibold text-gray-700">Actions</span>
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex justify-end">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onDeleteClick(row.original.id)}
            className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 px-3 py-1"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ] as ColumnDef<User>[];
};