import {
     ColumnDef,
     // Table as TableType,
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
   import { CirclePlus } from "lucide-react";
   import { DataTablePagination } from "../ui/table-pagination";
   import { useMemo, useState } from "react";
//    import {
//      Dialog,
//      DialogContent,
//      DialogDescription,
//      DialogFooter,
//      DialogHeader,
//      DialogTitle,
//      DialogTrigger,
//    } from "@/components/ui/dialog";
//    import { Label } from "@/components/ui/label";
//    import { useState } from "react";
//    import { CSVLink } from "react-csv";
//    import { Data } from "react-csv/lib/core";
//    import { formatDate } from "@/lib/utils";
   
   
interface DataTableProps<TData, TValue> {
     columns: ColumnDef<TData, TValue>[];
     data: TData[];
     isLoading?: boolean;
     onAddItem?: () => void;
     addText?: string;
  addOptions?: Array<{ value: string; label: string }>; // backward compatible
  addRawOptions?: Array<{ value: string; label: string }>;
  addPackingOptions?: Array<{ value: string; label: string }>;
  addInternalConsumablesOptions?: Array<{ value: string; label: string }>;
  addSubAssemblyOptions?: Array<{ value: string; label: string }>;
  addSemiFurnishedOptions?: Array<{ value: string; label: string }>;
  onAddSelected?: (value: string, quantity: number) => void;
   }
   
  function InlineAdd({
    options,
    rawOptions,
    packingOptions,
    internalConsumablesOptions,
    subAssemblyOptions,
    semiFurnishedOptions,
    onAddSelected,
    addText,
  }: {
    options?: Array<{ value: string; label: string }>;
    rawOptions?: Array<{ value: string; label: string }>;
    packingOptions?: Array<{ value: string; label: string }>;
    internalConsumablesOptions?: Array<{ value: string; label: string }>;
    subAssemblyOptions?: Array<{ value: string; label: string }>;
    semiFurnishedOptions?: Array<{ value: string; label: string }>;
    onAddSelected: (value: string, quantity: number) => void;
    addText?: string;
  }) {
    const hasSplit = (rawOptions && rawOptions.length > 0) || (packingOptions && packingOptions.length > 0) || 
                     (internalConsumablesOptions && internalConsumablesOptions.length > 0) || 
                     (subAssemblyOptions && subAssemblyOptions.length > 0) || 
                     (semiFurnishedOptions && semiFurnishedOptions.length > 0);
    const effectiveOptions = options ?? rawOptions ?? [];
    const [group, setGroup] = useState<'rm' | 'pm' | 'ic' | 'sa' | 'sf'>('rm');
    const [selected, setSelected] = useState<string>("");
    const [qty, setQty] = useState<number>(1);
    
    const getGroupConfig = (groupType: string) => {
      switch (groupType) {
        case 'rm': return {
          color: 'border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-blue-50',
          icon: '📦',
          name: 'Raw Materials',
          gradient: 'from-blue-500 to-blue-600'
        };
        case 'pm': return {
          color: 'border-amber-300 focus:border-amber-500 focus:ring-amber-200 bg-amber-50',
          icon: '📦',
          name: 'Packing Materials',
          gradient: 'from-amber-500 to-orange-600'
        };
        case 'ic': return {
          color: 'border-purple-300 focus:border-purple-500 focus:ring-purple-200 bg-purple-50',
          icon: '🔧',
          name: 'Internal Consumables',
          gradient: 'from-purple-500 to-violet-600'
        };
        case 'sa': return {
          color: 'border-orange-300 focus:border-orange-500 focus:ring-orange-200 bg-orange-50',
          icon: '⚙️',
          name: 'Sub Assembly Goods',
          gradient: 'from-orange-500 to-red-600'
        };
        case 'sf': return {
          color: 'border-teal-300 focus:border-teal-500 focus:ring-teal-200 bg-teal-50',
          icon: '🔨',
          name: 'Semi Furnished Goods',
          gradient: 'from-teal-500 to-cyan-600'
        };
        default: return {
          color: 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-200 bg-gray-50',
          icon: '📦',
          name: 'Materials',
          gradient: 'from-indigo-500 to-purple-600'
        };
      }
    };
    
    const groupConfig = getGroupConfig(group);
    
    const optionsToShow = useMemo(() => {
      if (!hasSplit) return effectiveOptions;
      
      switch (group) {
        case 'rm': return rawOptions ?? [];
        case 'pm': return packingOptions ?? [];
        case 'ic': return internalConsumablesOptions ?? [];
        case 'sa': return subAssemblyOptions ?? [];
        case 'sf': return semiFurnishedOptions ?? [];
        default: return rawOptions ?? [];
      }
    }, [hasSplit, group, rawOptions, packingOptions, internalConsumablesOptions, subAssemblyOptions, semiFurnishedOptions, effectiveOptions]);
    
    return (
      <div className="ml-4 flex flex-wrap items-center gap-4 bg-gradient-to-r from-gray-50 to-white p-4 rounded-xl border-2 border-gray-200 shadow-sm">
        {hasSplit && (
          <div className="flex flex-col space-y-2">
            <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Category</label>
            <div className="relative">
              <select
                className={`bg-white border-2 rounded-xl h-12 pl-12 pr-10 text-sm font-medium shadow-lg transition-all duration-300 focus:outline-none focus:ring-3 focus:shadow-xl min-w-[180px] appearance-none cursor-pointer ${groupConfig.color}`}
                value={group}
                onChange={(e) => {
                  const g = e.target.value as 'rm' | 'pm' | 'ic' | 'sa' | 'sf';
                  setGroup(g);
                  setSelected("");
                }}
              >
                <option value="rm">� Raw Materials</option>
                <option value="pm">� Packing Materials</option>
                <option value="ic">� Internal Consumables</option>
                <option value="sa">⚙️ Sub Assembly Goods</option>
                <option value="sf">� Semi Furnished Goods</option>
              </select>
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-lg">
                {groupConfig.icon}
              </div>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex flex-col space-y-2 flex-1 min-w-[250px]">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            {hasSplit ? `Select ${groupConfig.name}` : 'Select Item'}
          </label>
          <div className="relative">
            <select
              className={`bg-white border-2 rounded-xl h-12 pl-4 pr-10 text-sm font-medium shadow-lg transition-all duration-300 focus:outline-none focus:ring-3 focus:shadow-xl w-full appearance-none cursor-pointer ${groupConfig.color}`}
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
            >
              <option value="" disabled className="text-gray-400">
                {optionsToShow.length === 0 
                  ? `No ${groupConfig.name.toLowerCase()} available` 
                  : `Choose from ${optionsToShow.length} ${groupConfig.name.toLowerCase()}`
                }
              </option>
              {optionsToShow.map((opt, index) => (
                <option key={opt.value} value={opt.value} className="py-2">
                  {`${index + 1}. ${opt.label}`}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {optionsToShow.length === 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 p-2 bg-yellow-50 border border-yellow-200 rounded-lg text-xs text-yellow-700">
                ⚠️ No items available in this category
              </div>
            )}
          </div>
        </div>
        
        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Quantity</label>
          <div className="relative">
            <input
              className="bg-white border-2 border-gray-300 rounded-xl h-12 pl-10 pr-4 text-sm font-medium shadow-lg transition-all duration-300 focus:outline-none focus:ring-3 focus:border-indigo-500 focus:ring-indigo-200 focus:shadow-xl w-24 text-center"
              type="number"
              min={0.01}
              step={0.01}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value) || 1)}
              placeholder="1.0"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col space-y-2">
          <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide opacity-0">Action</label>
          <Button
            variant={"outline"}
            className={`gap-3 bg-gradient-to-r ${groupConfig.gradient} text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-0.5 h-12 px-6 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-lg`}
            onClick={() => {
              if (!selected) return;
              onAddSelected(selected, qty > 0 ? qty : 1);
              setSelected("");
              setQty(1);
            }}
            disabled={!selected || optionsToShow.length === 0}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            <span>{addText || "Add Component"}</span>
          </Button>
        </div>
      </div>
    );
  }

export function ProductFormulation<TData, TValue>({
  columns,
  data,
  isLoading = false,
  onAddItem,
  addText,
  addOptions,
  addRawOptions,
  addPackingOptions,
  addInternalConsumablesOptions,
  addSubAssemblyOptions,
  addSemiFurnishedOptions,
  onAddSelected,
}: DataTableProps<TData, TValue>) {
     const table = useReactTable({
       columns,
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
       <div className="space-y-6">
         {/* Enhanced Header Section */}
         <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
             <div className="flex items-center space-x-3">
               <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                 <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                 </svg>
               </div>
               <div>
                 <h3 className="text-lg font-semibold text-gray-900">Bill of Material</h3>
                 <p className="text-sm text-gray-600">Manage component materials and formulation</p>
               </div>
             </div>
             <div className="flex items-center space-x-3 w-full sm:w-auto">
               <div className="relative flex-1 sm:flex-initial">
                 <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                 </svg>
                 <Input
                   placeholder="Search components..."
                   className="pl-10 h-10 w-full sm:w-72 border-gray-300 focus:border-indigo-500 focus:ring-indigo-200 shadow-sm"
                   onChange={(e) => table.setGlobalFilter(e.target.value)}
                 />
               </div>
             </div>
           </div>

           {/* Inline Add Section */}
           {(onAddSelected && (addOptions || addRawOptions || addPackingOptions || addInternalConsumablesOptions || addSubAssemblyOptions || addSemiFurnishedOptions)) ? (
             <div className="mt-6 pt-6 border-t border-gray-200">
               <div className="flex items-center space-x-2 mb-4">
                 <div className="w-6 h-6 bg-green-500 rounded-lg flex items-center justify-center">
                   <CirclePlus size={14} className="text-white" />
                 </div>
                 <h4 className="text-sm font-semibold text-gray-900">Add New Component</h4>
               </div>
               <InlineAdd
                 addText={addText}
                 options={addOptions}
                 rawOptions={addRawOptions}
                 packingOptions={addPackingOptions}
                 internalConsumablesOptions={addInternalConsumablesOptions}
                 subAssemblyOptions={addSubAssemblyOptions}
                 semiFurnishedOptions={addSemiFurnishedOptions}
                 onAddSelected={onAddSelected}
               />
             </div>
           ) : (
             onAddItem && (
               <div className="mt-6 pt-6 border-t border-gray-200">
                 <Button variant={"outline"} className="gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105" onClick={onAddItem}>
                   <CirclePlus size={16} />
                   {addText || "Add Component"}
                 </Button>
               </div>
             )
           )}
         </div>

         {/* Enhanced Table Section */}
         <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
           <div className="overflow-x-auto">
             <Table>
               <TableHeader className="bg-gradient-to-r from-gray-50 to-indigo-50">
                 {table.getHeaderGroups().map((headerGroup) => (
                   <TableRow key={headerGroup.id} className="border-b border-gray-200">
                     {headerGroup.headers.map((header) => {
                       return (
                         <TableHead 
                           key={header.id} 
                           style={{ width: header.column.getSize() }}
                           className="text-gray-700 font-semibold py-4 px-6 text-left"
                         >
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
                     <TableCell colSpan={columns.length} className="h-32 text-center">
                       <div className="flex flex-col items-center justify-center space-y-3">
                         <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                           <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                           </svg>
                         </div>
                         <p className="text-gray-600 font-medium">Loading components...</p>
                       </div>
                     </TableCell>
                   </TableRow>
                 ) : table.getRowModel().rows?.length ? (
                   table.getRowModel().rows.map((row, index) => (
                     <TableRow 
                       key={row.id} 
                       data-state={row.getIsSelected() && "selected"}
                       className={`border-b border-gray-100 hover:bg-gray-50 transition-colors duration-150 ${
                         index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                       }`}
                     >
                       {row.getVisibleCells().map((cell) => (
                         <TableCell key={cell.id} className="py-4 px-6 text-gray-900">
                           {flexRender(cell.column.columnDef.cell, cell.getContext())}
                         </TableCell>
                       ))}
                     </TableRow>
                   ))
                 ) : (
                   <TableRow>
                     <TableCell colSpan={columns.length} className="h-32 text-center">
                       <div className="flex flex-col items-center justify-center space-y-3">
                         <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                           <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                           </svg>
                         </div>
                         <div className="text-center">
                           <p className="text-gray-900 font-medium">No components found</p>
                           <p className="text-gray-500 text-sm">Add materials to build your product formulation</p>
                         </div>
                       </div>
                     </TableCell>
                   </TableRow>
                 )}
               </TableBody>
             </Table>
           </div>
         </div>
         
         <DataTablePagination table={table} />
       </div>
     );
   }
   
//    interface FilterDialogProps<TData, TValue> {
//      columns: ColumnDef<TData, TValue>[];
//      table: TableType<TData>;
//    }
   
//    function FilterDialog<TData, TValue>({ columns, table }: FilterDialogProps<TData, TValue>) {
//      const [open, setOpen] = useState(false);
   
//      return (
//        <Dialog open={open} onOpenChange={setOpen}>
//          <DialogTrigger>
//            <Button variant={"outline"} className="ml-4 gap-2">
//              <Filter size={16} />
//              Filters
//            </Button>
//          </DialogTrigger>
//          <DialogContent className="bg-white">
//            <DialogHeader>
//              <DialogTitle>Filters</DialogTitle>
//            </DialogHeader>
//            <DialogDescription>
//              <div className="flex flex-col gap-4">
//                {columns.map((column) => {
//                  if (!column.id) return null;
//                  if (!column.header) return null;
//                  if (column.id == "Actions" || column.id == "actions") return null;
   
//                  return (
//                    <div key={column.id} className="flex flex-col gap-2">
//                      <Label>{String(column.header)}</Label>
//                      <Input
//                        placeholder={`Filter ${column.header}`}
//                        value={table.getColumn(column.id ?? "")?.getFilterValue() as string}
//                        onChange={(e) =>
//                          table.getColumn(column.id ?? "")?.setFilterValue(e.target.value)
//                        }
//                      />
//                    </div>
//                  );
//                })}
//              </div>
//            </DialogDescription>
//            <DialogFooter>
//              <Button
//                variant="outline"
//                onClick={() => {
//                  setOpen(false);
//                  table.resetColumnFilters();
//                }}
//              >
//                Clear
//              </Button>
//            </DialogFooter>
//          </DialogContent>
//        </Dialog>
//      );
//    }
   