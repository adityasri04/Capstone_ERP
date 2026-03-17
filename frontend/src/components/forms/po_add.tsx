import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getApprovedVendorsForPO, getVendorInfoByName, searchItemsPo } from "@/lib/api";
import { toast } from "sonner";

// Add TypeScript declaration for window.searchTimeout
declare global {
  interface Window {
    searchTimeout: ReturnType<typeof setTimeout> | undefined;
  }
}

// Item from item master
interface ItemMaster {
  item_id: string;
  item_code: string;
  item_name: string;
  item_description?: string | null;
  hsn_code?: string | null;
  unit_price?: string | number | null;
  model_no?: string | null;
  specification?: string | null;
}

const PurchaseOrderSchema = z.object({
  po_no: z.string().min(1, "PO No. is required"),
  vendor_name: z.string().min(1, "Vendor name is required"),
  vendor_code: z.string().optional(),
  address: z.string().optional(),
  email_id: z.string().optional().or(z.literal("")),
  gstin: z.string().optional(),
  price_basis: z.string().optional(),
  delivery_schedule: z.string().optional(),
  payment_terms: z.string().optional(),
  transportation: z.string().optional(),
  status: z.enum(["Open", "Close"]),
  gst: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : 0)),
  shipping_details: z.array(
    z.object({
      name: z.string().min(1, "Name is required"),
      address: z.string().optional(),
      contact_number: z.string().optional(),
      email_id: z.string().optional().or(z.literal("")),
    }),
  ),
  item_details: z.array(
    z.object({
      item_id: z.number().optional(), // Add this line
      item_name: z.string().min(1, "Item name is required"),
      description: z.string().optional(),
      material_code: z.string().optional(),
      hsn_code: z.string().optional(),
      model_no: z.string().optional(),
      specification: z.string().optional(),
      batch_no: z.string().optional(),
      quantity: z.number().min(1, "Quantity must be at least 1"),
      rate: z.number().min(0, "Rate must be non-negative"),
      total_amount: z.number().optional(),
    }),
  ),
});

export type PurchaseOrderFormValues = z.infer<typeof PurchaseOrderSchema>;

export default function AddPurchaseOrderForm({
  onSubmit,
  isLoading,
  defaultValues,
  onCancel,
}: {
  onSubmit: (data: PurchaseOrderFormValues) => void;
  isLoading?: boolean;
  defaultValues?: Partial<PurchaseOrderFormValues>;
  onCancel?: () => void;
}) {
  const [vendors, setVendors] = useState<any[]>([]);
  const [, setLoadingVendors] = useState(false);
  const [fetchingVendorInfo, setFetchingVendorInfo] = useState(false);
  const [itemSuggestions, setItemSuggestions] = useState<ItemMaster[]>([]);
  const [activeItemIndex, setActiveItemIndex] = useState<number | null>(null);
  const [searchingItems, setSearchingItems] = useState(false);
  const [] = useState(0);

  const form = useForm<PurchaseOrderFormValues>({
    resolver: zodResolver(PurchaseOrderSchema),
    defaultValues: {
      po_no: "",
      vendor_name: "",
      vendor_code: "",
      address: "",
      email_id: "",
      gstin: "",
      price_basis: "",
      delivery_schedule: "",
      payment_terms: "",
      transportation: "",
      status: "Open",
      shipping_details: [
        {
          name: "",
          address: "",
          contact_number: "",
          email_id: "",
        },
      ],
      item_details: [
        {
          item_name: "",
          description: "",
          material_code: "",
          hsn_code: "",
          model_no: "",
          specification: "",
          batch_no: "",
          quantity: 1,
          rate: 0,
          total_amount: 0,
        },
      ],
      ...defaultValues,
    },
  });

  const {
    fields: itemFields,
    append: appendItem,
    remove: removeItem,
  } = useFieldArray({
    control: form.control,
    name: "item_details",
  });

  // Fetch approved vendors on component mount
  useEffect(() => {
    const fetchVendors = async () => {
      try {
        setLoadingVendors(true);
        const vendorList = await getApprovedVendorsForPO();
        setVendors(vendorList || []);
      } catch (error) {
        console.error("Error fetching vendors:", error);
        toast.error("Failed to fetch vendors");
      } finally {
        setLoadingVendors(false);
      }
    };

    fetchVendors();
  }, []);

  // Watch vendor name changes to auto-fetch vendor details
  const watchedVendorName = form.watch("vendor_name");

  useEffect(() => {
    const fetchVendorInfo = async () => {
      if (!watchedVendorName || watchedVendorName.trim() === "") return;

      try {
        setFetchingVendorInfo(true);
        const vendorInfo = await getVendorInfoByName(watchedVendorName);

        if (vendorInfo) {
          // Auto-fill vendor details with the shouldDirty option
          form.setValue("vendor_code", vendorInfo.vendor_id?.toString() || "", {
            shouldDirty: true,
          });
          form.setValue("address", vendorInfo.address || "", { shouldDirty: true });
          form.setValue("email_id", vendorInfo.email || "", { shouldDirty: true });
          form.setValue("gstin", vendorInfo.gst_no || "", { shouldDirty: true });
          form.setValue("payment_terms", vendorInfo.payment_type || "", { shouldDirty: true });

          // ❌ Remove the manual force update
          // setForceUpdate(prev => prev + 1);
        }
      } catch (error) {
        console.error("Error fetching vendor info:", error);
      } finally {
        setFetchingVendorInfo(false);
      }
    };

    const timeoutId = setTimeout(fetchVendorInfo, 500);
    return () => clearTimeout(timeoutId);
  }, [watchedVendorName, form]);

  // Calculate total amount for each item
  const calculateItemTotal = (index: number) => {
    const quantity = form.getValues(`item_details.${index}.quantity`);
    const rate = form.getValues(`item_details.${index}.rate`);
    const total = quantity * rate;
    // ✅ FIX: Add options to ensure re-render
    form.setValue(`item_details.${index}.total_amount`, total, { shouldDirty: true });
    return total;
  };

  // Search for items when typing in item name field
  const searchItems = async (term: string, index: number) => {
    if (!term || term.trim().length < 2) {
      setItemSuggestions([]);
      return;
    }

    try {
      setSearchingItems(true);
      setActiveItemIndex(index);
      const results = await searchItemsPo(term);
      setItemSuggestions(results || []);
    } catch (error) {
      console.error("Error searching items:", error);
      setItemSuggestions([]);
    } finally {
      setSearchingItems(false);
    }
  };

  // Handle item name change with simple timeout-based debounce
  const handleItemNameChange = (value: string, index: number) => {
    if (window.searchTimeout) {
      clearTimeout(window.searchTimeout);
    }

    window.searchTimeout = setTimeout(() => {
      searchItems(value, index);
    }, 300);
  };

  // Select item from suggestions
  const selectItem = (item: ItemMaster, index: number) => {
    // Set form values for this item with options to trigger a re-render
    form.setValue(`item_details.${index}.item_name`, item.item_name || "", { shouldDirty: true });
    form.setValue(`item_details.${index}.description`, item.item_description || "", {
      shouldDirty: true,
    });
    form.setValue(`item_details.${index}.material_code`, item.item_code || "", {
      shouldDirty: true,
    });
    form.setValue(`item_details.${index}.hsn_code`, item.hsn_code || "", { shouldDirty: true });
    form.setValue(`item_details.${index}.model_no`, item.model_no || "", { shouldDirty: true });
    form.setValue(`item_details.${index}.specification`, item.specification || "", {
      shouldDirty: true,
    });
    form.setValue(`item_details.${index}.rate`, Number(item.unit_price) || 0, {
      shouldDirty: true,
    });
    form.setValue(`item_details.${index}.batch_no`, generateBatchNumber(), { shouldDirty: true });

    // Calculate total amount (this will now also correctly update the UI)
    calculateItemTotal(index);

    // ❌ Remove the manual force update
    // setForceUpdate(prev => prev + 1);

    // Close suggestions dropdown
    setItemSuggestions([]);
    setActiveItemIndex(null);
  };

  // Add a new empty item to the form
  const addEmptyItem = () => {
    appendItem({
      item_name: "",
      description: "",
      material_code: "",
      hsn_code: "",
      model_no: "",
      specification: "",
      batch_no: "",
      quantity: 1,
      rate: 0,
      total_amount: 0,
    });
  };

  // Generate a batch number automatically with date
  const generateBatchNumber = () => {
    const date = new Date();
    return `B${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, "0")}${String(date.getDate()).padStart(2, "0")}`;
  };

  // Suggestion dropdown styles
  const suggestionStyles = {
    position: "absolute" as const,
    width: "100%",
    zIndex: 10,
    backgroundColor: "white",
    border: "1px solid #e2e8f0",
    borderRadius: "0.375rem",
    marginTop: "0.25rem",
    maxHeight: "15rem",
    overflowY: "auto" as const,
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* General Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            name="po_no"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>PO Number *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter PO number" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="vendor_name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Vendor Name *
                  {fetchingVendorInfo && (
                    <span className="text-sm text-blue-600 ml-2">(Loading...)</span>
                  )}
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter vendor name" list="vendors-list" />
                </FormControl>
                <datalist id="vendors-list">
                  {vendors.map((vendor) => (
                    <option key={vendor.vendor_id} value={vendor.name_of_company} />
                  ))}
                </datalist>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="vendor_code"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendor Code</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Auto-filled from vendor"
                    readOnly
                    className="bg-gray-50"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="address"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Auto-filled from vendor" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="email_id"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email ID</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Auto-filled from vendor" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="gstin"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>GSTIN</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Auto-filled from vendor" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="price_basis"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price Basis</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter price basis" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="delivery_schedule"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Delivery Schedule</FormLabel>
                <FormControl>
                  <Input {...field} type="date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="payment_terms"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Payment Terms</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Auto-filled from vendor" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="transportation"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transportation</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter transportation details" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="status"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <select {...field} className="w-full border rounded-md p-2">
                    <option value="Open">Open</option>
                    <option value="Close">Close</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="gst"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>GST Rate (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    {...field}
                    placeholder="Enter GST rate"
                    onChange={(e) => {
                      // Ensure field.onChange gets called with the string value
                      field.onChange(e.target.value);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Shipping Details Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Shipping Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              name="shipping_details.0.name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter shipping name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="shipping_details.0.address"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter shipping address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="shipping_details.0.contact_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Number</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter contact number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="shipping_details.0.email_id"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email ID</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter email ID" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Items Section */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Item Details</h2>
            <Button
              type="button"
              onClick={addEmptyItem}
              variant="outline"
              size="sm"
              className="bg-blue-600 text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {itemFields.map((field, index) => (
            <div key={field.id} className="border rounded-lg p-4 mb-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium">Item {index + 1}</h3>
                {itemFields.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeItem(index)}
                    variant="outline"
                    size="sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <FormField
                  name={`item_details.${index}.item_name`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="relative">
                      <FormLabel>Item Name *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Type to search items"
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            handleItemNameChange(e.target.value, index);
                          }}
                          onBlur={() => {
                            setTimeout(() => {
                              if (activeItemIndex === index) {
                                setItemSuggestions([]);
                                setActiveItemIndex(null);
                              }
                            }, 150);
                          }}
                          autoComplete="off"
                        />
                      </FormControl>
                      {activeItemIndex === index && itemSuggestions.length > 0 && (
                        <div style={suggestionStyles}>
                          {searchingItems ? (
                            <div className="p-2 text-gray-500 text-center">Searching...</div>
                          ) : (
                            itemSuggestions.map((item) => (
                              <div
                                key={item.item_id}
                                className="p-2 hover:bg-gray-100 cursor-pointer"
                                //onClick={() => selectItem(item, index)}
                                onMouseDown={() => selectItem(item, index)}
                              >
                                <div className="font-medium">{item.item_name}</div>
                                <div className="text-xs text-gray-500">
                                  {item.item_code && `Code: ${item.item_code}`}
                                  {item.hsn_code && ` • HSN: ${item.hsn_code}`}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.material_code`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Material Code</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder="Auto-filled from item"
                          readOnly
                          className="bg-gray-50"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.description`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Auto-filled from item" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.hsn_code`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HSN Code</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Auto-filled from item" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.model_no`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model No</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Auto-filled from item" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.specification`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Specification</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Auto-filled from item" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.batch_no`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Batch No</FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input {...field} placeholder="Enter batch number" />
                        </FormControl>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const batchNo = generateBatchNumber();
                            form.setValue(`item_details.${index}.batch_no`, batchNo, {
                              shouldDirty: true,
                            });
                            //setForceUpdate(prev => prev + 1);
                          }}
                          title="Generate Batch Number"
                          className="whitespace-nowrap"
                        >
                          Generate
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.quantity`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          min="1"
                          placeholder="0"
                          onChange={(e) => {
                            const value = parseInt(e.target.value) || 0;
                            field.onChange(value);
                            setTimeout(() => calculateItemTotal(index), 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.rate`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rate *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          onChange={(e) => {
                            const value = parseFloat(e.target.value) || 0;
                            field.onChange(value);
                            setTimeout(() => calculateItemTotal(index), 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  name={`item_details.${index}.total_amount`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          step="0.01"
                          readOnly
                          className="bg-gray-50"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          ))}

          {itemFields.length === 0 && (
            <div className="border rounded-lg p-8 mb-4 text-center text-gray-500">
              <p>No items added yet. Click "Add Item" to add your first item.</p>
              <Button type="button" onClick={addEmptyItem} variant="outline" className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add First Item
              </Button>
            </div>
          )}

          {/* Order Total */}
          {itemFields.length > 0 && (
            <div className="flex justify-end mb-4">
              <div className="bg-gray-50 p-4 rounded-lg text-right">
                <div className="text-sm text-gray-500 mb-1">Total Amount</div>
                <div className="text-xl font-bold">
                  ₹
                  {itemFields
                    .reduce(
                      (sum, _, i) => sum + (form.getValues(`item_details.${i}.total_amount`) || 0),
                      0,
                    )
                    .toFixed(2)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            {isLoading ? "Creating..." : "Submit"}
          </Button>

          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
