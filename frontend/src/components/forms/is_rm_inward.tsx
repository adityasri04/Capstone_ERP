import { MouseEventHandler, useState, useEffect } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { AutoComplete, type Option } from "@/components/autocomplete";
import { CirclePlus } from "lucide-react";
import LabelItem from "@/components/labelItem";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";

// Define Supplier interface
interface Supplier {
  id: string;
  name: string;
}

// Define Location interface
interface Location {
  id: string;
  name: string;
}

export const FormSchema = z.object({
  item_id: z.string(),
  type_id: z.string().default("1"),
  quantity: z.string(),
  inward_date: z.string().optional(),
  inward_location_id: z.string(),
  supplier_id: z.string(),
  supplier_batch_no: z.string(),
  self_batch_no: z.string(),
  gst: z.string(),
  discount: z.string(),
  purchase_value: z.string(),
});

export default function ISRMInwardForm({
  onSubmit,
  raw_materials,
  locations,
  suppliers,
  defaultValues,
  onCancel,
  stockTypeLabels
}: {
  onSubmit: SubmitHandler<z.infer<typeof FormSchema>>;
  raw_materials: InventoryStockRawMaterial[];
  locations: Location[];
  suppliers: Supplier[];
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: z.infer<typeof FormSchema>;
  stockTypeLabels?: Record<number|string, string>;
}) {
  console.log("ISRMInwardForm received props:", {
    raw_materials: raw_materials?.length,
    locations: locations?.length,
    suppliers: suppliers?.length,
    raw_materials_data: raw_materials,
    locations_data: locations,
    suppliers_data: suppliers
  });
  const form = useForm<z.infer<typeof FormSchema>>({
    // resolver: zodResolver(RawMaterialFormSchema),
    defaultValues: defaultValues ?? {},
  });

  const [selectedRawMaterial, setSelectedRawMaterial] = useState<InventoryStockRawMaterial | null>(null);

  // When default values are provided (edit mode), set selected item
  useEffect(() => {
    if (defaultValues?.item_id) {
      const rm = raw_materials.find((r) => String(r.id) === String(defaultValues.item_id));
      if (rm) {
        console.log("Setting selected raw material from defaultValues:", rm);
        setSelectedRawMaterial(rm);
      }
    }
  }, [defaultValues?.item_id, raw_materials]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div>
          {/* Raw Material Selection */}
          <FormField
            control={form.control}
            name="item_id"
            render={({ field }) => (
              <FormItem className="space-y-2 mb-8">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Select Material *
                </FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    const selectedRM = raw_materials.find((rm) => rm.id === value);
                    if (selectedRM) {
                      setSelectedRawMaterial(selectedRM);
                      form.setValue("type_id", String(selectedRM.type_id));
                    }
                  }}
                  defaultValue={field.value}
                  value={field.value ?? ""}
                >
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm">
                      <SelectValue placeholder="Search and select material" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-white border-gray-200 shadow-lg">
                    {raw_materials.map((rm) => (
                      <SelectItem key={rm.id} value={rm.id} className="hover:bg-blue-50 cursor-pointer">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center mr-3">
                            <span className="text-white text-xs font-bold">{(rm.name || 'M').charAt(0)}</span>
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{rm.name || 'Unknown Material'}</div>
                            <div className="text-xs text-gray-500">{rm.code || 'N/A'}</div>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Display Raw Material Details */}
          {selectedRawMaterial && (
            <div className="bg-gradient-to-br from-blue-50/50 to-indigo-100/30 rounded-lg p-6 mb-8 border border-blue-200">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <h4 className="font-semibold text-gray-800">Material Details</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <LabelItem label="ID">{selectedRawMaterial.id}</LabelItem>
                <LabelItem label="Code">{selectedRawMaterial.code || "N/A"}</LabelItem>
                <LabelItem label="Name">{selectedRawMaterial.name || "N/A"}</LabelItem>
                <LabelItem label="Short Name">{selectedRawMaterial.short_name || "N/A"}</LabelItem>
                <LabelItem label="Material Type">{selectedRawMaterial.material_type || "N/A"}</LabelItem>
                <LabelItem label="Stock Type">{(stockTypeLabels && stockTypeLabels[String(selectedRawMaterial.stock_type)]) || "Inward Stock"}</LabelItem>
                <LabelItem label="UOM">{selectedRawMaterial.uom || "N/A"}</LabelItem>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {/* Quantity */}
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    Quantity *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter inward quantity" 
                      {...field} 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="inward_date"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Inward Date *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      value={field.value || new Date().toISOString().slice(0, 10)}
                      onChange={(e) => field.onChange(e.target.value || new Date().toISOString().slice(0, 10))}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            {/* Supplier Batch No */}
            <FormField
              control={form.control}
              name="supplier_batch_no"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    Supplier Batch No.
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter supplier batch number" 
                      {...field} 
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            {/* Self Batch No */}
            <FormField
              control={form.control}
              name="self_batch_no"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Self Batch No.
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter self batch number" 
                      {...field} 
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            {/* Location Selection */}
            <FormField
              control={form.control}
              name="inward_location_id"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Location *
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                    defaultValue={field.value || ""}
                  >
                    <FormControl>
                      <SelectTrigger className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm">
                        <SelectValue placeholder="Select location" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-white border-gray-200 shadow-lg">
                      {locations.map((loc) => (
                        <SelectItem key={loc.id} value={loc.id} className="hover:bg-purple-50 cursor-pointer">
                          <div className="flex items-center">
                            <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                            {loc.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            {/* Supplier Selection - Autocomplete Search */}
            <FormField
              control={form.control}
              name="supplier_id"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Supplier *
                  </FormLabel>
                  <FormControl>
                    <AutoComplete
                      placeholder="Search supplier"
                      emptyMessage="No supplier found"
                      options={suppliers.map((s) => ({ value: String(s.id), label: String(s.name), original: s }))}
                      value={(() => {
                        const current = suppliers.find((s) => String(s.id) === String(field.value));
                        return current ? ({ value: String(current.id), label: String(current.name) } as Option) : undefined;
                      })()}
                      onValueChange={(opt) => field.onChange(opt?.value ?? "")}
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gst"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    GST (%)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder="0.00" 
                        type="number" 
                        step="0.01" 
                        {...field} 
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">%</span>
                    </div>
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
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    Discount (%)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        placeholder="0.00" 
                        type="number" 
                        step="0.01" 
                        {...field} 
                        className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 transition-all duration-200 shadow-sm"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">%</span>
                    </div>
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="purchase_value"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    Purchase Value (₹)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">₹</span>
                      <Input 
                        placeholder="0.00" 
                        type="number" 
                        step="0.01" 
                        {...field} 
                        className="pl-8 border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />
          </div>
        </div>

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
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <CirclePlus size={16} className="mr-2" />
              Submit Entry
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}