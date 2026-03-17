import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel, FormControl } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useState } from "react";
import { getInwardEntries } from "@/lib/api";
import { Textarea } from "@/components/ui/textarea";

const DisposeSchema = z.object({
  itemName: z.string().min(1, "Item name is required"), // stores item_code
  itemDisplayName: z.string().optional(), // human readable name for display
  batchNo: z.string().optional(), // stores self_batch_no (optional)
  quantity: z
    .string()
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Quantity must be a positive number",
    }),
  reason: z.string().min(1, "Reason is required"),
});

type DisposeFormData = z.infer<typeof DisposeSchema>;

interface DisposeFormProps {
  onSubmit: (data: DisposeFormData) => void;
  onCancel: () => void;
  defaultItemName?: string;
  defaultQuantity?: string;
  defaultReason?: string;
  defaultBatchNo?: string;
  maxQuantity: number;
  itemTypeId?: number; // needed to fetch available items per subform
  itemTypeName?: string; // needed for dynamic colors
}

export default function InventoryDisposeForm({
  onSubmit,
  onCancel,
  defaultItemName = "",
  defaultQuantity = "1",
  defaultReason = "",
  defaultBatchNo = "",
  maxQuantity,
  itemTypeId,
  itemTypeName = "Raw Material", // default to Raw Material
}: DisposeFormProps) {
  const [options, setOptions] = useState<{value:string; label:string; original?: any}[]>([]);
  const [batchNumbers, setBatchNumbers] = useState<string[]>([]);
  const [selectedItemCode, setSelectedItemCode] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
  
  // Set selectedItemCode when defaultItemName is provided (for edit mode)
  useEffect(() => {
    if (defaultItemName && defaultItemName !== selectedItemCode) {
      setSelectedItemCode(defaultItemName);
    }
  }, [defaultItemName]);
  
  useEffect(() => {
    async function load() {
      if (!itemTypeId) return;
      try {
        setLoading(true);
        setError(null);
        
        // Fetch items from Inward entries instead of Item Master
        const inwardEntries = await getInwardEntries(itemTypeId);
        console.log(`[DisposeForm] Fetched ${inwardEntries?.length || 0} inward entries for itemTypeId: ${itemTypeId}`);
        console.log("[DisposeForm] Raw inward entries:", inwardEntries);
        
        // Map inward entries to items for selection - using exact same logic as GenericUsedForm
        const mappedItems = inwardEntries.map((entry: any) => ({
          id: String(entry.item_code ?? entry.id ?? ""),
          name: entry.Name ?? entry.name ?? entry.item_name ?? "",
          item_code: entry.item_code,
          code: entry.item_code, // Add code field as alias
          uom: entry.unit_of_measurement ?? "",
          available: entry.Quantity ?? entry.quantity ?? entry.gross_amount ?? 0,
          total_inward: entry.Quantity ?? entry.quantity ?? entry.gross_amount ?? 0,
          total_used: 0, // Will be calculated based on used entries
          self_batch_no: entry["Batch No."] ?? entry.self_batch_no ?? "",
          inward_date: entry["Entry Date"] ?? entry.inward_date ?? "",
          supplier_name: entry.Supplier ?? entry.supplier_name ?? "",
          inward_location: entry.Location ?? entry.inward_location ?? "",
        })).filter((it: any) => {
          // More lenient filtering - allow items with just item_code or name
          const hasId = it.id && it.id !== "";
          const hasName = it.name && it.name.trim() !== "";
          const hasItemCode = it.item_code && it.item_code.trim() !== "";
          
          return hasId && (hasName || hasItemCode);
        });

        // Convert to options format for Select component
        const opts = mappedItems.map((rm: any) => {
          // Create a more descriptive label that includes distinguishing information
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
        });
        
        console.log(`[DisposeForm] Final options:`, opts);
        setOptions(opts);
        setError(null);
      } catch (error: any) {
        console.error("Error fetching inward entries for disposed form:", error);
        console.error("Error details:", error.response?.data || error.message);
        setOptions([]);
        setError("Failed to load inward items");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [itemTypeId]);

  // Fetch batch numbers when item is selected
  useEffect(() => {
    async function loadBatchNumbers() {
      if (!selectedItemCode || !itemTypeId) {
        setBatchNumbers([]);
        return;
      }
      
      console.log(`Fetching batch numbers for itemCode: ${selectedItemCode}, itemTypeId: ${itemTypeId}`);
      
      try {
        // Find the selected option to get the original inward entry
        const selectedOption = options.find(opt => opt.value === selectedItemCode);
        if (selectedOption && selectedOption.original) {
          // Use batch number directly from the selected inward entry
          const batchNo = selectedOption.original["Batch No."] ?? selectedOption.original.self_batch_no ?? "";
          if (batchNo && batchNo.trim() !== "") {
            console.log(`Using batch number from selected inward entry: ${batchNo}`);
            setBatchNumbers([batchNo]);
          } else {
            console.log("No batch number found in selected inward entry");
            setBatchNumbers([]);
          }
        } else {
          // Fallback: fetch from inward entries
          const inward = await getInwardEntries(Number(itemTypeId));
          const batches = new Set<string>();
          
          (inward || []).forEach((entry: any) => {
            const entryItemCode = entry.item_code ?? "";
            if (String(entryItemCode) === String(selectedItemCode)) {
              const batchNo = entry["Batch No."] ?? entry.self_batch_no ?? "";
              if (batchNo && batchNo.trim() !== "") {
                batches.add(batchNo);
              }
            }
          });
          
          const batchArray = Array.from(batches).filter(b => b.trim() !== "");
          console.log(`Final batch numbers:`, batchArray);
          setBatchNumbers(batchArray);
        }
      } catch (error: any) {
        console.error("Error fetching batch numbers:", error);
        setBatchNumbers([]);
      }
    }
    
    loadBatchNumbers();
  }, [selectedItemCode, itemTypeId, options]);
  
  const form = useForm<DisposeFormData>({
    resolver: zodResolver(DisposeSchema),
    defaultValues: {
      itemName: defaultItemName,
      itemDisplayName: defaultItemName,
      batchNo: defaultBatchNo,
      quantity: defaultQuantity,
      reason: defaultReason,
    },
  });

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
                <span>Add Entry</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Add Disposed Entry</h1>
              <p className="text-gray-600 mt-1">Record disposal of {itemTypeName.toLowerCase()} inventory items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                {/* Item Selection */}
                <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2 ${colorScheme.bgLight} rounded-lg`}>
                      <svg className={`h-5 w-5 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Item Selection</h3>
                      <p className="text-sm text-gray-600">Select item to dispose from inventory</p>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="itemName"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className={`w-4 h-4 mr-2 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          Select from Inward Items *
                        </FormLabel>
                        <FormControl>
                          <Select 
                            value={field.value} 
                            onValueChange={(val) => {
                              console.log('Item selected:', val);
                              field.onChange(val);
                              setSelectedItemCode(val); // Set selectedItemCode directly to the value (ID)
                              
                              const found = options.find(o => o.value === val);
                              console.log('Found option:', found);
                              if (found) {
                                form.setValue("itemDisplayName", found.label, { shouldDirty: true });
                                console.log('itemDisplayName set to:', found.label);
                              } else {
                                form.setValue("itemDisplayName", "", { shouldDirty: true });
                              }
                            }}
                            disabled={loading}
                          >
                            <SelectTrigger className={`border-gray-300 ${colorScheme.focusBorder} ${colorScheme.focusRing} transition-all duration-200 shadow-sm`}>
                              <SelectValue placeholder={
                                loading ? "Loading inward items..." : 
                                error ? "Error loading items" :
                                options.length > 0 ? "Select from Inward Items" : 
                                "No Inward Items Available"
                              } />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-gray-200 shadow-lg">
                              {options.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value} className={`${colorScheme.hoverBg} cursor-pointer`}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        {error && (
                          <p className="text-sm text-red-500 mt-1">{error}</p>
                        )}
                      </FormItem>
                    )}
                  />
                </div>

                {/* Batch Selection */}
                <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Batch Information</h3>
                      <p className="text-sm text-gray-600">Select or enter batch number</p>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="batchNo"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          Batch Number
                        </FormLabel>
                        <FormControl>
                          {batchNumbers.length > 0 ? (
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm">
                                <SelectValue placeholder="Select batch number" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-200 shadow-lg">
                                {batchNumbers.map((batch) => (
                                  <SelectItem key={batch} value={batch} className="hover:bg-green-50 cursor-pointer">
                                    {batch}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : selectedItemCode ? (
                            <div className="space-y-2">
                              <Input {...field} placeholder="No batch numbers found for this item" disabled className="border-gray-300 bg-gray-50" />
                              <p className="text-sm text-gray-500">
                                {selectedItemCode ? 
                                  "This item doesn't have any batch numbers in INWARD or USED sections. You can manually enter a batch number or leave it empty." : 
                                  "Select an item first to see available batch numbers."
                                }
                              </p>
                              <Input 
                                {...field} 
                                placeholder="Enter batch number manually (optional)" 
                                disabled={false}
                                onChange={(e) => field.onChange(e.target.value)}
                                className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                              />
                            </div>
                          ) : (
                            <Input {...field} placeholder="Select an item first" disabled className="border-gray-300 bg-gray-50" />
                          )}
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                {/* Quantity and Reason */}
                <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <svg className="h-5 w-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">Disposal Details</h3>
                      <p className="text-sm text-gray-600">Enter quantity and reason for disposal</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Quantity *
                          </FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              type="number" 
                              min="1" 
                              max={maxQuantity.toString()} 
                              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                              placeholder="Enter quantity to dispose"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="reason"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Reason for Disposal *
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Enter reason for disposal" 
                              className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm min-h-[100px]"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Fields marked with * are required
                  </div>
                  <div className="flex gap-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={onCancel}
                      className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className={`px-6 py-2 bg-gradient-to-r ${colorScheme.gradientFrom} ${colorScheme.gradientTo} text-white ${colorScheme.hoverFrom} ${colorScheme.hoverTo} transition-all duration-200 shadow-lg hover:shadow-xl`}
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Submit Disposal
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
