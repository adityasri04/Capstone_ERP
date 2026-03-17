import { MouseEventHandler, useState, useEffect } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { AutoComplete, type Option } from "@/components/autocomplete";
import { CirclePlus } from "lucide-react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { getItems, getBatchesForItem, createUsedEntry, getInventoryEntryById, getInwardEntries, updateInventoryEntry } from "@/lib/api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export const UsedFormSchema = z.object({
  rm_id: z.string(),
  batch_id: z.string(),
  used_qty: z.string(),
});

interface GenericUsedFormProps {
  itemTypeId: number;
  itemTypeName: string;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: z.infer<typeof UsedFormSchema>;
  redirectPath: string;
  isEdit?: boolean;
  onFormSubmit?: (data: any) => void;
}

export default function GenericUsedForm({
  itemTypeId,
  itemTypeName,
  onCancel,
  defaultValues,
  redirectPath,
  isEdit = false,
  onFormSubmit
}: GenericUsedFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [rawMaterials, setRawMaterials] = useState<InventoryStockRawMaterial[]>([]);
  const [batchNumbers, setBatchNumbers] = useState<string[]>([]);
  const [selectedItemCode, setSelectedItemCode] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof UsedFormSchema>>({
    resolver: zodResolver(UsedFormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  const [selectedRawMaterial, setSelectedRawMaterial] = useState<InventoryStockRawMaterial | null>(null);
  const [selectedBatchNo, setSelectedBatchNo] = useState<any>(null);

  // Dynamic color scheme based on material type
  const getColorScheme = () => {
    switch (itemTypeName.toLowerCase()) {
      case 'packing material':
        return {
          iconBg: 'bg-orange-600',
          focusBorder: 'focus:border-orange-500',
          focusRing: 'focus:ring-orange-500',
          gradientFrom: 'from-orange-600',
          gradientTo: 'to-orange-700',
          hoverFrom: 'hover:from-orange-700',
          hoverTo: 'hover:to-orange-800',
          hoverBg: 'hover:bg-orange-50',
          iconText: 'text-orange-600',
          bgLight: 'bg-orange-100',
          borderColor: 'border-orange-300'
        };
      case 'finished goods':
        return {
          iconBg: 'bg-green-600',
          focusBorder: 'focus:border-green-500',
          focusRing: 'focus:ring-green-500',
          gradientFrom: 'from-green-600',
          gradientTo: 'to-emerald-600',
          hoverFrom: 'hover:from-green-700',
          hoverTo: 'hover:to-emerald-700',
          hoverBg: 'hover:bg-green-50',
          iconText: 'text-green-600',
          bgLight: 'bg-green-100',
          borderColor: 'border-green-300'
        };
      case 'standard goods':
        return {
          iconBg: 'bg-green-600',
          focusBorder: 'focus:border-green-500',
          focusRing: 'focus:ring-green-500',
          gradientFrom: 'from-green-500',
          gradientTo: 'to-emerald-500',
          hoverFrom: 'hover:from-green-600',
          hoverTo: 'hover:to-emerald-600',
          hoverBg: 'hover:bg-green-50',
          iconText: 'text-green-600',
          bgLight: 'bg-green-100',
          borderColor: 'border-green-300'
        };
      case 'sub assembly goods':
        return {
          iconBg: 'bg-indigo-600',
          focusBorder: 'focus:border-indigo-500',
          focusRing: 'focus:ring-indigo-500',
          gradientFrom: 'from-indigo-500',
          gradientTo: 'to-purple-500',
          hoverFrom: 'hover:from-indigo-600',
          hoverTo: 'hover:to-purple-600',
          hoverBg: 'hover:bg-indigo-50',
          iconText: 'text-indigo-600',
          bgLight: 'bg-indigo-100',
          borderColor: 'border-indigo-300'
        };
      case 'semi furnished goods':
        return {
          iconBg: 'bg-pink-600',
          focusBorder: 'focus:border-pink-500',
          focusRing: 'focus:ring-pink-500',
          gradientFrom: 'from-pink-500',
          gradientTo: 'to-rose-500',
          hoverFrom: 'hover:from-pink-600',
          hoverTo: 'hover:to-rose-600',
          hoverBg: 'hover:bg-pink-50',
          iconText: 'text-pink-600',
          bgLight: 'bg-pink-100',
          borderColor: 'border-pink-300'
        };
      case 'internal consumables':
        return {
          iconBg: 'bg-amber-600',
          focusBorder: 'focus:border-amber-500',
          focusRing: 'focus:ring-amber-500',
          gradientFrom: 'from-amber-500',
          gradientTo: 'to-orange-500',
          hoverFrom: 'hover:from-amber-600',
          hoverTo: 'hover:to-orange-600',
          hoverBg: 'hover:bg-amber-50',
          iconText: 'text-amber-600',
          bgLight: 'bg-amber-100',
          borderColor: 'border-amber-300'
        };
      case 'packed goods':
        return {
          iconBg: 'bg-purple-600',
          focusBorder: 'focus:border-purple-500',
          focusRing: 'focus:ring-purple-500',
          gradientFrom: 'from-purple-500',
          gradientTo: 'to-indigo-500',
          hoverFrom: 'hover:from-purple-600',
          hoverTo: 'hover:to-indigo-600',
          hoverBg: 'hover:bg-purple-50',
          iconText: 'text-purple-600',
          bgLight: 'bg-purple-100',
          borderColor: 'border-purple-300'
        };
      case 'raw material':
      default:
        return {
          iconBg: 'bg-blue-600',
          focusBorder: 'focus:border-blue-500',
          focusRing: 'focus:ring-blue-500',
          gradientFrom: 'from-blue-600',
          gradientTo: 'to-indigo-600',
          hoverFrom: 'hover:from-blue-700',
          hoverTo: 'hover:to-indigo-700',
          hoverBg: 'hover:bg-blue-50',
          iconText: 'text-blue-600',
          bgLight: 'bg-blue-100',
          borderColor: 'border-blue-300'
        };
    }
  };

  const colorScheme = getColorScheme();

  // Fetch initial data
  useEffect(() => {
    if (isEdit && id) {
      fetchEditData();
    } else {
      fetchInitialData();
    }
  }, [isEdit, id, itemTypeId]);

  const fetchEditData = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      
      const entryData = await getInventoryEntryById(id!, itemTypeId);
      const items = await getItems({ item_type: itemTypeId });
      const mappedItems = items.map((item: any) => ({
        id: String(item.item_code ?? item.item_id ?? item.id ?? ""),
        name: item.item_name ?? item.name,
        item_code: item.item_code,
        uom: item.unit_of_measurement,
      })).filter((it: any) => it.id && it.id !== "");
      
      setRawMaterials(mappedItems);
      
      let quantity = "";
      if (entryData.inventory_type_id === 4) {
        quantity = entryData.inward_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 3) {
        quantity = entryData.used_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 2) {
        quantity = entryData.disposed_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 5) {
        quantity = entryData.recovery_quantity?.toString() || "";
      } else {
        quantity = entryData.gross_amount?.toString() || "";
      }

      const formData = {
        rm_id: entryData.item_code || "",
        batch_id: entryData.self_batch_no || "",
        used_qty: quantity
      };
      
      form.reset(formData);
      
      const selectedItem = mappedItems.find((item: any) => item.id === formData.rm_id);
      if (selectedItem) {
        setSelectedRawMaterial(selectedItem);
        const itemCode = selectedItem.item_code && selectedItem.item_code.trim() !== "" 
          ? selectedItem.item_code 
          : selectedItem.name || "";
        setSelectedItemCode(itemCode);
        
        const batches = await getBatchesForItem(itemCode, itemTypeId);
        setBatchNumbers((batches || []).filter((b: string) => !!b));
      }
      
    } catch (error) {
      console.error("Error fetching edit data:", error);
      setError("Failed to load entry data for editing");
      toast.error("Failed to load entry data for editing");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchInitialData = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      
      const inwardEntries = await getInwardEntries(itemTypeId);
      
      const mappedItems = inwardEntries.map((entry: any) => ({
        id: String(entry.item_code ?? entry.id ?? ""),
        name: entry.Name ?? entry.name ?? entry.item_name ?? "",
        item_code: entry.item_code,
        code: entry.item_code,
        uom: entry.unit_of_measurement ?? "",
        available: entry.Quantity ?? entry.quantity ?? entry.gross_amount ?? 0,
        total_inward: entry.Quantity ?? entry.quantity ?? entry.gross_amount ?? 0,
        total_used: 0,
        self_batch_no: entry["Batch No."] ?? entry.self_batch_no ?? "",
        inward_date: entry["Entry Date"] ?? entry.inward_date ?? "",
        supplier_name: entry.Supplier ?? entry.supplier_name ?? "",
        inward_location: entry.Location ?? entry.inward_location ?? "",
      })).filter((it: any) => {
        const hasId = it.id && it.id !== "";
        const hasName = it.name && it.name.trim() !== "";
        const hasItemCode = it.item_code && it.item_code.trim() !== "";
        
        return hasId && (hasName || hasItemCode);
      });
      
      setRawMaterials(mappedItems);
      
    } catch (error: any) {
      console.error("Error fetching inward entries:", error);
      setError("Failed to fetch available inward items");
      toast.error("Failed to fetch available inward items");
    } finally {
      setInitialLoading(false);
    }
  };

  // Fetch batch numbers when item is selected
  useEffect(() => {
    async function fetchBatchNumbers() {
      if (selectedItemCode && selectedRawMaterial) {
        try {
          const batchNo = selectedRawMaterial.self_batch_no;
          
          if (batchNo && batchNo.trim() !== "") {
            setBatchNumbers([batchNo]);
          } else {
            const batches = await getBatchesForItem(selectedItemCode, itemTypeId);
            const filteredBatches = (batches || []).filter((b: string) => !!b && b.trim() !== "");
            setBatchNumbers(filteredBatches);
          }
        } catch (error: any) {
          console.error("Error fetching batch numbers:", error);
          setBatchNumbers([]);
          toast.error("Failed to fetch batch numbers");
        }
      } else {
        setBatchNumbers([]);
      }
    }

    fetchBatchNumbers();
  }, [selectedItemCode, selectedRawMaterial, itemTypeId]);

  const onSubmit: SubmitHandler<z.infer<typeof UsedFormSchema>> = async (data) => {
    try {
      setLoading(true);
      
      const selectedItem = rawMaterials.find((item: any) => item.id === data.rm_id);
      if (!selectedItem) {
        toast.error("Selected item not found");
        return;
      }
      
      const usedQty = parseFloat(data.used_qty);
      if (isNaN(usedQty) || usedQty <= 0) {
        toast.error("Please enter a valid quantity");
        return;
      }
      
      if (selectedItem.available && usedQty > selectedItem.available) {
        toast.error(`Quantity exceeds available stock (${selectedItem.available})`);
        return;
      }
      
      const payload = {
        item_code: data.rm_id,
        name: selectedItem?.name || '',
        quantity: data.used_qty,
        self_batch_no: data.batch_id,
        gross_amount: data.used_qty,
        unit_of_measurement: selectedItem?.uom || '',
        inventory_type_id: 3,
        item_type_id: itemTypeId
      };
      
      if (isEdit && id) {
        await updateInventoryEntry(id, payload);
        if (onFormSubmit) {
          onFormSubmit(data);
          return;
        }
        toast.success("Entry updated successfully");
        navigate(redirectPath, { state: { refreshUsed: true, tab: "used" } });
      } else {
        await createUsedEntry(itemTypeId, payload);
        toast.success("Entry added successfully");
        navigate(redirectPath, { state: { refreshUsed: true, tab: "used" } });
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(isEdit ? "Failed to update entry" : "Failed to add entry");
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (itemId: string) => {
    const selectedItem = rawMaterials.find((item: any) => item.id === itemId);
    if (selectedItem) {
      const itemCode = selectedItem.item_code && selectedItem.item_code.trim() !== "" 
        ? selectedItem.item_code 
        : selectedItem.name || "";
      setSelectedItemCode(itemCode);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <div className={`bg-gradient-to-r ${colorScheme.gradientFrom} ${colorScheme.gradientTo} px-8 py-6`}>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Loading...</h1>
                  <p className={`${itemTypeName.toLowerCase() === 'packing material' ? 'text-orange-100' : 'text-blue-100'} mt-1`}>Please wait while we load the form</p>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-center h-64">
                <div className="text-lg text-gray-600">Loading form data...</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-rose-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-red-200 overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-rose-600 px-8 py-6">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mr-4">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white">Error</h1>
                  <p className="text-red-100 mt-1">Something went wrong</p>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="text-center">
                <div className="text-xl font-semibold mb-4 text-red-600">Error Loading Form</div>
                <p className="text-gray-600 mb-6">{error}</p>
                <Button 
                  onClick={() => window.location.reload()} 
                  className="px-6 py-2 bg-gradient-to-r from-red-600 to-rose-600 text-white hover:from-red-700 hover:to-rose-700 transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Retry
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 ${colorScheme.iconBg} rounded-lg flex items-center justify-center shadow-md`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                <span>Inventory & Stock</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>{itemTypeName}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>{isEdit ? "Edit Entry" : "Add Entry"}</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{isEdit ? "Edit Used Entry" : "Add Used Entry"}</h1>
              <p className="text-gray-600 mt-1">Record {itemTypeName.toLowerCase()} usage for inventory tracking and analysis</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 gap-8">
                  <FormField
                    control={form.control}
                    name="rm_id"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className={`w-4 h-4 mr-2 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          Select from Inward {itemTypeName} *
                        </FormLabel>
                        <FormControl>
                          <AutoComplete
                            placeholder={`Search Inward ${itemTypeName}`}
                            emptyMessage={`No Inward ${itemTypeName} found`}
                            options={rawMaterials.map((rm) => {
                              const baseName = rm.name || rm.item_name || rm.item_code || rm.id;
                              const batchNo = rm.self_batch_no ? ` (Batch: ${rm.self_batch_no})` : '';
                              const supplier = rm.supplier_name ? ` - ${rm.supplier_name}` : '';
                              const location = rm.inward_location ? ` @ ${rm.inward_location}` : '';
                              const qty = rm.available ? ` [Qty: ${rm.available}]` : '';
                              
                              const descriptiveLabel = `${baseName}${batchNo}${supplier}${location}${qty}`;
                              
                              return { 
                                value: String(rm.id), 
                                label: descriptiveLabel, 
                                original: rm 
                              };
                            })}
                            value={(() => {
                              const current = rawMaterials.find((rm) => String(rm.id) === String(field.value));
                              if (!current) return undefined;
                              
                              const baseName = current.name || current.item_name || current.item_code || current.id;
                              const batchNo = current.self_batch_no ? ` (Batch: ${current.self_batch_no})` : '';
                              const supplier = current.supplier_name ? ` - ${current.supplier_name}` : '';
                              const location = current.inward_location ? ` @ ${current.inward_location}` : '';
                              const qty = current.available ? ` [Qty: ${current.available}]` : '';
                              
                              const descriptiveLabel = `${baseName}${batchNo}${supplier}${location}${qty}`;
                              
                              return { value: String(current.id), label: descriptiveLabel } as Option;
                            })()}
                            onValueChange={(opt) => {
                              const value = opt?.value ?? "";
                              field.onChange(value);
                              const selectedRM = rawMaterials.find((rm) => String(rm.id) === value);
                              setSelectedRawMaterial(selectedRM || null);
                              if (selectedRM) {
                                const itemCode = selectedRM.item_code && selectedRM.item_code.trim() !== "" 
                                  ? selectedRM.item_code 
                                  : selectedRM.name || "";
                                setSelectedItemCode(itemCode);
                              } else {
                                setSelectedItemCode("");
                              }
                              if (handleItemChange) handleItemChange(value);
                            }}
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-xs" />
                      </FormItem>
                    )}
                  />

                  {selectedRawMaterial && (
                    <div className={`bg-gradient-to-r ${itemTypeName.toLowerCase() === 'packing material' ? 'from-orange-50 to-orange-50' : 'from-blue-50 to-indigo-50'} rounded-lg p-6 border ${itemTypeName.toLowerCase() === 'packing material' ? 'border-orange-200' : 'border-blue-200'} mt-6`}>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <svg className={`w-5 h-5 mr-2 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Selected Material Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Item Code</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.item_code || selectedRawMaterial.code || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Name</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.name || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">UOM</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.uom || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">Available Quantity</div>
                          <div className="text-sm font-semibold text-green-700">{selectedRawMaterial.available || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Batch No.</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.self_batch_no || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Supplier</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.supplier_name || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Location</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.inward_location || 'N/A'}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Inward Date</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.inward_date ? new Date(selectedRawMaterial.inward_date).toLocaleDateString() : 'N/A'}</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="batch_id"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          Select Self Batch No. *
                        </FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            const selectedBatch = batchNumbers.find((batch) => batch === value);
                            setSelectedBatchNo(selectedBatch || null);
                          }}
                          defaultValue={field.value}
                          value={field.value ?? ""}
                          disabled={loading || batchNumbers.length === 0}
                        >
                          <FormControl>
                            <SelectTrigger className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm">
                              <SelectValue placeholder="Select batch number" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-white border-gray-200 shadow-lg">
                            {batchNumbers.map((batch) => (
                              <SelectItem key={batch} value={String(batch)} className="hover:bg-purple-50 cursor-pointer">
                                <div className="flex items-center">
                                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                                    <span className="text-white text-xs font-bold">{(batch || 'B').charAt(0)}</span>
                                  </div>
                                  <div className="font-medium text-gray-900">{batch}</div>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-red-500 text-xs" />
                      </FormItem>
                    )}
                  />

                  {selectedBatchNo && (
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-200 mt-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        Selected Batch Details
                      </h3>
                      <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Batch Number</div>
                        <div className="text-sm font-semibold text-gray-900">{selectedBatchNo}</div>
                      </div>
                    </div>
                  )}

                  <FormField
                    control={form.control}
                    name="used_qty"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          Used Quantity *
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter Used Quantity" 
                            {...field} 
                            disabled={loading}
                            type="number"
                            min="0"
                            step="0.01"
                            className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                          />
                        </FormControl>
                        <FormMessage className="text-red-500 text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Fields marked with * are required
                  </div>
                  <div className="flex gap-4">
                    <Button 
                      type="button" 
                      onClick={onCancel || (() => navigate(-1))} 
                      variant="outline"
                      disabled={loading}
                      className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={loading}
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.gradientFrom} ${colorScheme.gradientTo} text-white ${colorScheme.hoverFrom} ${colorScheme.hoverTo} transition-all duration-200 shadow-lg hover:shadow-xl`}
                    >
                      <CirclePlus size={16} className="mr-2" />
                      {loading ? "Submitting..." : (isEdit ? "Update Entry" : "Submit Entry")}
                    </Button>
                  </div>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}