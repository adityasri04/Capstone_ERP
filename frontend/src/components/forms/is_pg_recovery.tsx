import { MouseEventHandler, useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { CirclePlus } from "lucide-react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { getBatchesForItem } from "@/lib/api";
import { toast } from "sonner";

// Define Customer interface
interface Customer {
  id: string;
  name: string;
}

export const FormSchema = z.object({
  item_id: z.string(),
  batch_id: z.string(),
  quantity: z.string(),
  customer_id: z.string(),
  discount: z.string(),
  reason: z.string(),
  note: z.string(),
});

export default function PackedGoodsRecoveryForm({
  onSubmit,
  raw_materials,
  customers,
  defaultValues,
  onCancel,
}: {
  onSubmit: SubmitHandler<z.infer<typeof FormSchema>>;
  raw_materials: InventoryStockRawMaterial[];
  batch_no: InventoryStockRawMaterial[];
  customers: Customer[];
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: z.infer<typeof FormSchema>;
}) {
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  const [selectedRawMaterial, setSelectedRawMaterial] = useState<InventoryStockRawMaterial | null>(null);
  const [selectedBatchNo, setSelectedBatchNo] = useState<InventoryStockRawMaterial | null>(null);
  const [internalBatches, setInternalBatches] = useState<{ id: string; name: string }[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(false);

  // Reset form when default values change (for edit mode)
  useEffect(() => {
    if (defaultValues) {
      console.log("Resetting form with default values:", defaultValues);
      form.reset(defaultValues);
      console.log("Form values after reset:", form.getValues());
    }
  }, [defaultValues, form]);

  // When default values are provided (edit), set selected item
  useEffect(() => {
    if (defaultValues?.item_id) {
      const rm = raw_materials.find((r) => String(r.id) === String(defaultValues.item_id));
      if (rm) {
        console.log("Setting selected raw material:", rm);
        setSelectedRawMaterial(rm);
      }
    }
  }, [defaultValues?.item_id, raw_materials]);

  // Set default batch number when batches are loaded and default values exist
  useEffect(() => {
    if (defaultValues?.batch_id && internalBatches.length > 0) {
      const defaultBatch = internalBatches.find((batch) => String(batch.id) === String(defaultValues.batch_id));
      if (defaultBatch) {
        console.log("Setting default batch number:", defaultBatch);
        setSelectedBatchNo(defaultBatch as any);
        // Also update the form field
        form.setValue("batch_id", String(defaultBatch.id));
      }
    }
  }, [defaultValues?.batch_id, internalBatches, form]);

  // Set default customer when customers are loaded and default values exist
  useEffect(() => {
    if (defaultValues?.customer_id && customers.length > 0) {
      const defaultCustomer = customers.find((customer) => String(customer.id) === String(defaultValues.customer_id));
      if (defaultCustomer) {
        console.log("Setting default customer:", defaultCustomer);
        // Also update the form field
        form.setValue("customer_id", String(defaultCustomer.id));
      }
    }
  }, [defaultValues?.customer_id, customers, form]);

  // Fetch batch numbers for selected item
  useEffect(() => {
    async function fetchBatches() {
      if (!selectedRawMaterial) {
        setInternalBatches([]);
        return;
      }
      setLoadingBatches(true);
      try {
        const itemCode = String((selectedRawMaterial as any).item_code ?? (selectedRawMaterial as any).code ?? selectedRawMaterial.name ?? selectedRawMaterial.id ?? "").trim();
        if (!itemCode) {
          setInternalBatches([]);
          return;
        }
        console.log(`Fetching batch numbers for itemCode: "${itemCode}", itemTypeId: 8`);
        const batches = await getBatchesForItem(itemCode, 8); // 8 = Packed Goods
        console.log("Raw batch response:", batches);
        const options = Array.from(new Set((batches || []).map((b: any) => String(b).trim()).filter((b: string) => b !== "")))
          .map((b) => ({ id: String(b), name: String(b) }));
        console.log("Processed batch options:", options);
        setInternalBatches(options);
        if (options.length === 0) {
          toast.message("No batches found for selected product");
        }
      } catch (_e) {
        setInternalBatches([]);
      } finally {
        setLoadingBatches(false);
      }
    }
    fetchBatches();
  }, [selectedRawMaterial]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                <span>Inventory & Stock</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>Packed Goods</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>Add Recovery Entry</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">Add Recovery Entry</h1>
              <p className="text-gray-600 mt-1">Record recovery of packed goods from customers for inventory tracking</p>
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
                  {/* Product Selection */}
                  <FormField
                    control={form.control}
                    name="item_id"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                          Select Product *
                        </FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={(value) => {
                              field.onChange(value);
                              const selectedRM = raw_materials.find((rm) => String(rm.id) === String(value));
                              setSelectedRawMaterial(selectedRM || null);
                              // Clear previously selected batch when product changes
                              form.setValue("batch_id", "");
                              setSelectedBatchNo(null);
                            }}
                            defaultValue={field.value}
                            value={field.value ?? ""}
                          >
                            <SelectTrigger className="h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm">
                              <SelectValue placeholder="Search and select a product..." />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-gray-200 shadow-lg">
                              {raw_materials.map((rm) => (
                                <SelectItem key={String(rm.id)} value={String(rm.id)} className="hover:bg-purple-50 cursor-pointer">
                                  <div className="flex items-center">
                                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                                      <span className="text-white text-xs font-bold">{(rm.name || 'P').charAt(0)}</span>
                                    </div>
                                    <div className="font-medium text-gray-900">{rm.name}</div>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage className="text-red-500 text-xs" />
                      </FormItem>
                    )}
                  />

                  {/* Product Details */}
                  {selectedRawMaterial && (
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-6 border border-purple-200 mt-6">
                      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Selected Product Details
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">ID</div>
                          <div className="text-sm font-semibold text-gray-900">{String(selectedRawMaterial.id)}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Code</div>
                          <div className="text-sm font-semibold text-gray-900">{String((selectedRawMaterial as any).item_code ?? (selectedRawMaterial as any).code ?? selectedRawMaterial.id)}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Name</div>
                          <div className="text-sm font-semibold text-gray-900">{selectedRawMaterial.name}</div>
                        </div>
                        <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">UOM</div>
                          <div className="text-sm font-semibold text-gray-900">{(selectedRawMaterial as any).uom || "PCS"}</div>
                        </div>
                        {selectedRawMaterial.short_name && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Short Name</div>
                            <div className="text-sm font-semibold text-gray-900">{(selectedRawMaterial as any).short_name}</div>
                          </div>
                        )}
                        {selectedRawMaterial.material_type && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
                            <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Material Type</div>
                            <div className="text-sm font-semibold text-gray-900">{(selectedRawMaterial as any).material_type}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Batch Selection */}
                  {selectedRawMaterial && (
                    <FormField
                      control={form.control}
                      name="batch_id"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            Select Batch No. *
                          </FormLabel>
                          <FormControl>
                            <Select
                              onValueChange={(value) => {
                                field.onChange(value);
                                const selectedBatch = internalBatches.find((batch) => String(batch.id) === String(value));
                                setSelectedBatchNo((selectedBatch as any) || null);
                              }}
                              defaultValue={field.value}
                              value={field.value ?? ""}
                              disabled={loadingBatches || internalBatches.length === 0}
                            >
                              <SelectTrigger className="h-12 border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm disabled:bg-gray-100">
                                <SelectValue placeholder={loadingBatches ? "Loading batches..." : internalBatches.length === 0 ? "No batches available" : "Search and select a batch..."} />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-gray-200 shadow-lg">
                                {internalBatches.map((batch) => (
                                  <SelectItem key={String(batch.id)} value={String(batch.id)} className="hover:bg-purple-50 cursor-pointer">
                                    <div className="flex items-center">
                                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                                        <span className="text-white text-xs font-bold">{(batch.name || 'B').charAt(0)}</span>
                                      </div>
                                      <div className="font-medium text-gray-900">Batch: {batch.name}</div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Selected Batch Details */}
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
                        <div className="text-sm font-semibold text-gray-900">{(selectedBatchNo as any).name}</div>
                      </div>
                    </div>
                  )}

                  {/* Customer Selection */}
                  <FormField
                    control={form.control}
                    name="customer_id"
                    render={({ field }) => (
                      <FormItem className="space-y-2">
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                          <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          Select Customer *
                        </FormLabel>
                        <FormControl>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value ?? ""}
                          >
                            <SelectTrigger className="h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm">
                              <SelectValue placeholder="Select customer..." />
                            </SelectTrigger>
                            <SelectContent className="bg-white border-gray-200 shadow-lg">
                              {customers.map((customer) => (
                                <SelectItem key={String(customer.id)} value={String(customer.id)} className="hover:bg-blue-50 cursor-pointer">
                                  <div className="flex items-center">
                                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                                      <span className="text-white text-xs font-bold">{(customer.name || 'C').charAt(0)}</span>
                                    </div>
                                    <div className="font-medium text-gray-900">{customer.name}</div>
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage className="text-red-500 text-xs" />
                      </FormItem>
                    )}
                  />

                  {/* Recovery Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            Recovery Quantity *
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter recovery quantity" 
                              type="number"
                              min="0"
                              step="0.01"
                              className="h-12 border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="discount"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                            </svg>
                            Discount Amount
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter discount amount" 
                              type="number"
                              min="0"
                              step="0.01"
                              className="h-12 border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 transition-all duration-200 shadow-sm"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Additional Information */}
                  <div className="grid grid-cols-1 gap-6">
                    <FormField
                      control={form.control}
                      name="reason"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            Reason for Return
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter reason for return" 
                              className="h-12 border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="note"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            Recovery Note
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter additional notes about the recovery" 
                              className="h-12 border-gray-300 focus:border-gray-500 focus:ring-gray-500 transition-all duration-200 shadow-sm"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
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
                      onClick={onCancel} 
                      variant="outline"
                      className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="px-6 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      <CirclePlus size={16} className="mr-2" />
                      Add Recovery Entry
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