import { MouseEventHandler, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { CirclePlus } from "lucide-react";
import LabelItem from "@/components/labelItem";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { getItems, getLocations, getVendors, getInventoryEntryById, createInwardEntry, updateInventoryEntry } from "@/lib/api";
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export const InwardFormSchema = z.object({
  item_id: z.string(),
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

interface GenericInwardFormProps {
  itemTypeId: number;
  itemTypeName: string;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: z.infer<typeof InwardFormSchema>;
  redirectPath: string;
  isEdit?: boolean;
}

export default function GenericInwardForm({
  itemTypeId,
  itemTypeName,
  onCancel,
  defaultValues,
  redirectPath,
  isEdit = false
}: GenericInwardFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<InventoryStockRawMaterial[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof InwardFormSchema>>({
    resolver: zodResolver(InwardFormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  const [selectedItem, setSelectedItem] = useState<InventoryStockRawMaterial | null>(null);

  // Fetch initial data for edit mode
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
      
      // Fetch the existing entry data
      const entryData = await getInventoryEntryById(id!, itemTypeId);
      
      // Fetch all form data
      const [itemsData, locationsData, vendorsData] = await Promise.all([
        getItems({ item_type: itemTypeId }),
        getLocations(),
        getVendors()
      ]);
      
      const mappedItems = itemsData.map((item: any) => ({
        id: String(item.item_id ?? item.id),
        name: item.item_name ?? item.name,
        item_code: item.item_code ?? item.code,
        uom: item.unit_of_measurement,
        purchase_rate: item.purchase_rate,
        mrp: item.mrp,
        gst: item.gst,
        discount: item.discount
      }));
      
      setItems(mappedItems);
      setLocations((locationsData || []).map((l: any) => ({ id: String(l.id ?? l.location_id ?? ""), name: l.name ?? l.location_name ?? "" })));
      setSuppliers((vendorsData || []).map((v: any) => ({ id: String(v.id ?? v.vendor_id ?? ""), name: v.name ?? v.company_name ?? v.name_of_company ?? "" })));
      
      // Resolve ids for selects based on existing entry data
      const resolvedItem = mappedItems.find((it: any) => (
        String(it.item_code) === String(entryData.item_code) ||
        String(it.name) === String(entryData.name)
      ));
      const resolvedLocation = (locationsData || []).find((l: any) => (
        String(l.id ?? l.location_id ?? "") === String(entryData.inward_location_id ?? "") ||
        String(l.name ?? l.location_name ?? "") === String(entryData.inward_location ?? "")
      ));
      // Resolve supplier by multiple possible fields (id or name variants)
      const norm = (s: any) => String(s ?? "").trim().toLowerCase();
      const resolvedSupplier = (vendorsData || []).find((v: any) => {
        const candIds = [v.id, v.vendor_id];
        const candNames = [v.name, v.company_name, v.name_of_company];
        const targetId = norm(entryData.supplier_id);
        const targetName = norm(entryData.supplier_name);
        return candIds.some((x: any) => norm(x) === targetId) || candNames.some((x: any) => norm(x) === targetName);
      });

      // Set form values from existing data
      // Get the correct quantity based on inventory type
      let quantity = "";
      if (entryData.inventory_type_id === 4) {
        // Inward entry
        quantity = entryData.inward_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 3) {
        // Used entry
        quantity = entryData.used_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 2) {
        // Disposed entry
        quantity = entryData.disposed_quantity?.toString() || "";
      } else if (entryData.inventory_type_id === 5) {
        // Recovery entry
        quantity = entryData.recovery_quantity?.toString() || "";
      } else {
        // Fallback to gross_amount
        quantity = entryData.gross_amount?.toString() || "";
      }

      const formData = {
        item_id: String(resolvedItem?.id ?? resolvedItem?.item_id ?? ""),
        quantity: quantity,
        inward_date: entryData.inward_date || new Date().toISOString().slice(0, 10),
        inward_location_id: String(resolvedLocation?.id ?? resolvedLocation?.location_id ?? ""),
        supplier_id: String(resolvedSupplier?.id ?? resolvedSupplier?.vendor_id ?? ""),
        supplier_batch_no: entryData.supplier_batch_no || "",
        self_batch_no: entryData.self_batch_no || "",
        gst: entryData.gst?.toString() || "",
        discount: entryData.discount?.toString() || "",
        purchase_value: entryData.purchase_rate?.toString() || ""
      };
      
      form.reset(formData);
      
      // Set selected item
      const selectedItemData = mappedItems.find((item: any) => String(item.id) === String(formData.item_id));
      if (selectedItemData) {
        setSelectedItem(selectedItemData);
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
      
      const [itemsData, locationsData, vendorsData] = await Promise.all([
        getItems({ item_type: itemTypeId }),
        getLocations(),
        getVendors()
      ]);
      
      const mappedItems = itemsData.map((item: any) => ({
        id: String(item.item_id ?? item.id),
        name: item.item_name ?? item.name,
        item_code: item.item_code ?? item.code,
        uom: item.unit_of_measurement,
        purchase_rate: item.purchase_rate,
        mrp: item.mrp,
        gst: item.gst,
        discount: item.discount
      }));
      
      setItems(mappedItems);
      setLocations((locationsData || []).map((l: any) => ({ id: String(l.id ?? l.location_id ?? ""), name: l.name ?? l.location_name ?? "" })));
      setSuppliers((vendorsData || []).map((v: any) => ({ id: String(v.id ?? v.vendor_id ?? ""), name: v.name ?? v.company_name ?? v.name_of_company ?? "" })));
      
    } catch (error) {
      console.error("Error fetching initial data:", error);
      setError("Failed to fetch form data");
      toast.error("Failed to fetch form data");
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit: SubmitHandler<z.infer<typeof InwardFormSchema>> = async (data) => {
    try {
      setLoading(true);
      
      // Validate selected item exists
      const selectedItemData = items.find(item => item.id === data.item_id);
      if (!selectedItemData) {
        toast.error("Selected item not found");
        return;
      }
      
      // Validate quantity
      const quantity = parseFloat(data.quantity);
      if (isNaN(quantity) || quantity <= 0) {
        toast.error("Please enter a valid quantity");
        return;
      }
      
      // Normalize date to YYYY-MM-DD for MySQL
      const normalizeDate = (d: string) => {
        if (!d) return d;
        // If it's already in YYYY-MM-DD, return as-is
        if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
        try {
          const dt = new Date(d);
          if (!isNaN(dt.getTime())) {
            const yyyy = dt.getFullYear();
            const mm = String(dt.getMonth() + 1).padStart(2, '0');
            const dd = String(dt.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
          }
        } catch {}
        // Fallback: strip time part if present
        return d.split('T')[0];
      };

      // Build the payload for the inventory table
      const payload = {
        item_code: selectedItemData.item_code || (selectedItemData as any).code || "",
        name: selectedItemData.name || "",
        purchase_rate: data.purchase_value || (selectedItemData as any).purchase_rate || null,
        mrp: (selectedItemData as any).mrp || null,
        gst: data.gst || (selectedItemData as any).gst || null,
        discount: data.discount || (selectedItemData as any).discount || null,
        unit_of_measurement: (selectedItemData as any).uom || (selectedItemData as any).unit_of_measurement || "",
        quantity: data.quantity,
        supplier_name: (suppliers.find((s: any) => String(s.id) === String(data.supplier_id)) || {}).name || "",
        inward_date: normalizeDate(data.inward_date || new Date().toISOString().slice(0, 10)),
        inward_location: (locations.find((l: any) => String(l.id) === String(data.inward_location_id)) || {}).name || "",
        supplier_batch_no: data.supplier_batch_no,
        self_batch_no: data.self_batch_no,
        inventory_type_id: 4,
        item_type_id: itemTypeId,
        gross_amount: data.quantity,
        approve_grn: 'no',
        reason_to_dispose: null,
        note: null,
        customer_name: null,
      } as any;

      if (isEdit && id) {
        await updateInventoryEntry(id, payload);
        toast.success("Entry updated successfully");
      } else {
        await createInwardEntry(itemTypeId, payload);
        toast.success("Entry added successfully");
      }
      
      navigate(redirectPath, { state: { refreshInward: true, tab: "inward_ar" } });
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(isEdit ? "Failed to update entry" : "Failed to add entry");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="text-red-500 text-center">
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p>{error}</p>
          <Button 
            onClick={() => window.location.reload()} 
            className="mt-4"
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">{isEdit ? "Edit" : "Add"} Inward Entry</h1>
      <hr className="my-4" />
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div>
            <FormField
              control={form.control}
              name="item_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select {itemTypeName}</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      const selectedItemData = items.find((item) => item.id === value);
                      setSelectedItem(selectedItemData || null);
                    }}
                    defaultValue={field.value}
                    value={field.value ?? ""}
                    disabled={loading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Search" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {items.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name || item.item_name || item.item_code || item.id}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedItem && (
              <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24 pt-4">
                <LabelItem label="ID">{selectedItem.id}</LabelItem>
                <LabelItem label="Code">{selectedItem.item_code || selectedItem.code}</LabelItem>
                <LabelItem label="Name">{selectedItem.name}</LabelItem>
                <LabelItem label="UOM">{selectedItem.uom}</LabelItem>
                {selectedItem.purchase_rate && (
                  <LabelItem label="Purchase Rate">{selectedItem.purchase_rate}</LabelItem>
                )}
                {selectedItem.mrp && (
                  <LabelItem label="MRP">{selectedItem.mrp}</LabelItem>
                )}
              </div>
            )}

            <div className="pt-10" />
            <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Quantity" 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="inward_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field} 
                        value={field.value || new Date().toISOString().slice(0, 10)}
                        onChange={(e) => field.onChange(e.target.value || new Date().toISOString().slice(0, 10))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="inward_location_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value ?? ""}
                      disabled={loading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Location" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={String(location.id)} value={String(location.id)}>
                            {location.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="supplier_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Supplier</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      value={field.value ?? ""}
                      disabled={loading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Supplier" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {suppliers.map((supplier) => (
                          <SelectItem key={String(supplier.id)} value={String(supplier.id)}>
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="supplier_batch_no"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Supplier Batch No.</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="self_batch_no"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Self Batch No.</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="gst"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GST</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter GST" 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="discount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Discount</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Discount" 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchase_value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Value</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Purchase Value" 
                        {...field} 
                        type="number"
                        min="0"
                        step="0.01"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <div className="flex gap-4 pt-8">
            <Button type="button" onClick={onCancel || (() => navigate(-1))} variant={"outline"} disabled={loading}>
              Cancel
            </Button>

            <Button type="submit" className="bg-[#7181E7]" disabled={loading}>
              <CirclePlus size={16} className="mr-2" />
              {loading ? "Submitting..." : (isEdit ? "Update" : "Submit")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
} 