import { MouseEventHandler, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { CirclePlus, Eye, EyeOff, FileText, Package } from "lucide-react";
import { getAllPurchaseOrders, getLocations, getVendors, createInwardEntry, getItems, createGRN, getPreviouslyUsedPOItems, getAvailablePOItems, updatePOItemUsage } from "@/lib/api";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ISRMInwardForm from "./is_rm_inward";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";

export const PurchaseOrderInwardFormSchema = z.object({
  entry_type: z.string(),
  item_id: z.string().optional(),
  purchase_order_id: z.string().optional(),
  grn_number: z.string().optional(),
  grn_date: z.string().optional(),
  transporter_name: z.string().optional(),
  quantity: z.string(),
  inward_date: z.string().optional(),
  inward_location_id: z.string(),
  supplier_id: z.string(),
  supplier_batch_no: z.string(),
  self_batch_no: z.string(),
  gst: z.string(),
  discount: z.string(),
  purchase_value: z.string(),
  ordered_quantity: z.string().min(1, "Ordered quantity is required"),
  received_quantity: z.string().min(1, "Received quantity is required"),
  rejected_quantity: z.string().min(1, "Rejected quantity is required"),
});

interface PurchaseOrderInwardFormProps {
  itemTypeId: number;
  itemTypeName: string;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  redirectPath?: string;
  initialData?: any;
  isEditMode?: boolean;
  onFormSubmit?: (data: any) => void;
}

interface PurchaseOrder {
  id: number;
  po_id: number;
  po_no: string;
  vendor_name: string;
  calculated_total: number;
}

interface POItem {
  item_id: number;
  item_name: string;
  material_code: string;
  hsn_code: string;
  batch_no: string;
  quantity: number;
  unit_price: number;
  sub_total: number;
  selected?: boolean;
  // New availability tracking fields
  ordered_quantity?: number;
  used_quantity?: number;
  available_quantity?: number;
  is_fully_used?: string;
  status?: string;
}

export default function PurchaseOrderInwardForm({
  itemTypeId,
  itemTypeName,
  onCancel,
  redirectPath = "/inventory-stock/raw-material",
  initialData,
  isEditMode = false,
  onFormSubmit,
}: PurchaseOrderInwardFormProps) {
  const navigate = useNavigate();
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [poItems, setPOItems] = useState<POItem[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [items, setItems] = useState<InventoryStockRawMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Dynamic color scheme based on material type
  const getColorScheme = () => {
    switch (itemTypeName.toLowerCase()) {
      case 'packing material':
        return {
          iconBg: 'bg-orange-600',
          focusBorder: 'focus:border-orange-500',
          focusRing: 'focus:ring-orange-500',
          gradientFrom: 'from-orange-500',
          gradientTo: 'to-orange-600',
          hoverFrom: 'hover:from-orange-600',
          hoverTo: 'hover:to-orange-700',
          hoverBg: 'hover:bg-orange-50',
          iconText: 'text-orange-600'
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
          iconText: 'text-green-600'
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
          iconText: 'text-green-600'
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
          iconText: 'text-amber-600'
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
          iconText: 'text-indigo-600'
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
          iconText: 'text-pink-600'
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
          iconText: 'text-purple-600'
        };
      case 'raw material':
      default:
        return {
          iconBg: 'bg-blue-600',
          focusBorder: 'focus:border-indigo-500',
          focusRing: 'focus:ring-indigo-500',
          gradientFrom: 'from-blue-600',
          gradientTo: 'to-indigo-600',
          hoverFrom: 'hover:from-blue-700',
          hoverTo: 'hover:to-indigo-700',
          hoverBg: 'hover:bg-indigo-50',
          iconText: 'text-blue-600'
        };
    }
  };

  const colorScheme = getColorScheme();
  const [error, setError] = useState<string | null>(null);
  const [showGRN, setShowGRN] = useState(true);
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null);
  const [entryType, setEntryType] = useState<string>("Select Material");
  const [, setPreviouslyUsedItems] = useState<any[]>([]);
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());
  const [grnQuantities, setGrnQuantities] = useState({
    ordered: "",
    received: "",
    rejected: ""
  });
  const [grnApproved, setGrnApproved] = useState(false);

  const form = useForm<z.infer<typeof PurchaseOrderInwardFormSchema>>({
    resolver: zodResolver(PurchaseOrderInwardFormSchema),
    defaultValues: {
      entry_type: initialData?.entry_type || "Select Material",
      item_id: initialData?.item_id || "",
      purchase_order_id: initialData?.purchase_order_id || "",
      grn_number: initialData?.grn_number || "",
      grn_date: initialData?.grn_date || new Date().toISOString().slice(0, 10),
      transporter_name: initialData?.transporter_name || "",
      quantity: initialData?.quantity || "",
      inward_date: initialData?.inward_date || new Date().toISOString().slice(0, 10),
      inward_location_id: initialData?.inward_location_id || "",
      supplier_id: initialData?.supplier_id || "",
      supplier_batch_no: initialData?.supplier_batch_no || "",
      self_batch_no: initialData?.self_batch_no || "",
      gst: initialData?.gst || "0",
      discount: initialData?.discount || "0",
      purchase_value: initialData?.purchase_value || "0",
      ordered_quantity: initialData?.ordered_quantity || "0",
      received_quantity: initialData?.received_quantity || "0",
      rejected_quantity: initialData?.rejected_quantity || "0",
    },
  });

  // Fetch initial data
  useEffect(() => {
    console.log("=== PURCHASE ORDER FORM useEffect DEBUG ===");
    console.log("PurchaseOrderInwardForm useEffect - isEditMode:", isEditMode);
    console.log("PurchaseOrderInwardForm useEffect - initialData:", initialData);
    console.log("initialData?.purchaseOrders exists:", !!initialData?.purchaseOrders);
    console.log("initialData?.purchaseOrders length:", initialData?.purchaseOrders?.length);
    
    if (isEditMode && initialData?.purchaseOrders) {
      console.log("Using prefetched data in edit mode");
      // Use prefetched data in edit mode
      setPurchaseOrders(initialData.purchaseOrders || []);
      setLocations(initialData.locations || []);
      setSuppliers(initialData.suppliers || []);
      setItems(initialData.items || []);
      setPOItems(initialData.poItems || []);
      
      // Fetch previously used items if this is a PO entry
      if (initialData.entry_type === "Select from Purchase Order" && initialData.purchase_order_id && 
          initialData.purchase_order_id !== "NaN" && !isNaN(Number(initialData.purchase_order_id))) {
        getPreviouslyUsedPOItems(initialData.purchase_order_id, itemTypeId)
          .then(usedItems => {
            setPreviouslyUsedItems(usedItems || []);
          })
          .catch(error => {
            console.error("Error fetching previously used items in edit mode:", error);
            setPreviouslyUsedItems([]);
          });
      }
      
      console.log("Entry type from initialData:", initialData.entry_type);
      console.log("Entry type type:", typeof initialData.entry_type);
      console.log("Entry type comparison:", initialData.entry_type === "Select from Purchase Order");
      console.log("Purchase order ID from initialData:", initialData.purchase_order_id);
      console.log("Purchase order ID type:", typeof initialData.purchase_order_id);
      
      // Initialize GRN quantities from initial data
      if (initialData.ordered_quantity || initialData.received_quantity || initialData.rejected_quantity) {
        console.log("Initializing GRN quantities from initial data");
        setGrnQuantities({
          ordered: initialData.ordered_quantity || "0",
          received: initialData.received_quantity || "0",
          rejected: initialData.rejected_quantity || "0"
        });
      }
      
      // Ensure GRN section is visible for PO entries in edit mode
      if (isEditMode && initialData.entry_type === "Select from Purchase Order") {
        console.log("Setting showGRN to true for PO entry in edit mode");
        setShowGRN(true);
      }
      
      console.log("=== END PURCHASE ORDER FORM useEffect DEBUG ===");
      
      // Set entry type and selected PO if it's a PO entry
      if (initialData.entry_type === "Select from Purchase Order" && initialData.purchase_order_id && 
          initialData.purchase_order_id !== "NaN" && !isNaN(Number(initialData.purchase_order_id))) {
        console.log("Setting entry type to Select from Purchase Order");
        setEntryType("Select from Purchase Order");
        const selectedPO = (initialData.purchaseOrders || []).find((po: any) => 
          String(po.id) === String(initialData.purchase_order_id)
        );
        if (selectedPO) {
          console.log("Found selected PO:", selectedPO);
          setSelectedPO(selectedPO);
        } else {
          console.warn("Purchase Order not found for ID:", initialData.purchase_order_id);
        }
        
        // Set selected items for PO entries
        const selectedItemsSet = new Set<number>();
        (initialData.poItems || []).forEach((item: any) => {
          if (item.selected) {
            selectedItemsSet.add(item.item_id);
          }
        });
        setSelectedItems(selectedItemsSet);
      } else if (initialData.entry_type === "Select Material") {
        console.log("Setting entry type to Select Material");
        setEntryType("Select Material");
      }
      
      setInitialLoading(false);
    } else {
      fetchInitialData();
    }
  }, [isEditMode, initialData]);

  const fetchInitialData = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      
      const [purchaseOrdersData, locationsData, vendorsData, itemsData] = await Promise.all([
        getAllPurchaseOrders(),
        getLocations(),
        getVendors(),
        getItems({ item_type: itemTypeId })
      ]);
      
      setPurchaseOrders(purchaseOrdersData || []);
      setLocations((locationsData || []).map((l: any) => ({ 
        id: String(l.id ?? l.location_id ?? ""), 
        name: l.name ?? l.location_name ?? "" 
      })));
      setSuppliers((vendorsData || []).map((v: any) => ({ 
        id: String(v.id ?? v.vendor_id ?? ""), 
        name: v.name ?? v.name_of_company ?? "" 
      })));
      
      // Map items for the Select Material form
      const mappedItems = (itemsData || []).map((item: any) => ({
        id: String(item.item_id ?? item.id),
        name: item.item_name ?? item.name,
        item_code: item.item_code ?? item.code,
        uom: item.unit_of_measurement,
        purchase_rate: item.purchase_rate,
        mrp: item.mrp,
        gst: item.gst,
        discount: item.discount,
        code: item.item_code ?? item.code,
        short_name: item.short_name,
        material_type: item.material_type,
        stock_type: item.stock_type,
        type_id: itemTypeId
      }));
      setItems(mappedItems);
    } catch (err) {
      console.error("Error fetching initial data:", err);
      setError("Failed to load form data");
    } finally {
      setInitialLoading(false);
    }
  };

  // Sync entry type with form when it changes
  useEffect(() => {
    if (entryType) {
      form.setValue("entry_type", entryType);
      console.log("Syncing entry type with form:", entryType);
    }
  }, [entryType, form]);

  const handleEntryTypeChange = (value: string) => {
    setEntryType(value);
    form.setValue("entry_type", value);
    
    // Reset form when switching entry types
    if (value === "Select Material") {
      setPOItems([]);
      setSelectedPO(null);
    }
  };

  // Helper function to check if an item has been previously used

  // Helper function to check if an item is unavailable (fully allotted)
  const isItemUnavailable = (item: POItem) => {
    // Use the status field from the API
    return item.status === 'Unavailable';
  };

  // Helper function to get item status
  const getItemStatus = (item: POItem) => {
    // Use the status from the API
    switch (item.status) {
      case 'Unavailable':
        return { status: 'Unavailable', color: 'bg-red-100 text-red-800' };
      case 'Available':
        return { status: 'Available', color: 'bg-green-100 text-green-800' };
      default:
        return { status: item.status || 'Unknown', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const handlePurchaseOrderChange = async (poId: string) => {
    if (!poId) {
      setPOItems([]);
      setSelectedPO(null);
      setSelectedItems(new Set());
      setPreviouslyUsedItems([]);
      return;
    }

    try {
      // Fetch available PO items with usage tracking
      const items = await getAvailablePOItems(poId);
      
      // Initialize items with selection state
      const itemsWithSelection = (items || []).map((item: any) => ({
        ...item,
        selected: false
      }));
      setPOItems(itemsWithSelection);
      setSelectedItems(new Set());
      setPreviouslyUsedItems([]); // No longer needed with new tracking system
      
      const selectedOrder = purchaseOrders.find(po => String(po.id) === poId);
      setSelectedPO(selectedOrder || null);
      
      // Auto-populate supplier if available
      if (selectedOrder) {
        const supplier = suppliers.find(s => s.name === selectedOrder.vendor_name);
        if (supplier) {
          form.setValue("supplier_id", supplier.id);
        }
      }
    } catch (err) {
      console.error("Error fetching PO items:", err);
      toast.error("Failed to load purchase order items");
    }
  };

  // Handle individual item selection
  const handleItemSelection = (itemId: number, selected: boolean) => {
    const newSelectedItems = new Set(selectedItems);
    if (selected) {
      newSelectedItems.add(itemId);
    } else {
      newSelectedItems.delete(itemId);
    }
    setSelectedItems(newSelectedItems);
    
    // Update the item in poItems array
    setPOItems(prevItems => 
      prevItems.map(item => 
        item.item_id === itemId ? { ...item, selected } : item
      )
    );
  };

  // Handle select all/none
  const handleSelectAll = (selectAll: boolean) => {
    const newSelectedItems = new Set<number>();
    if (selectAll) {
      // Only select available items (not unavailable)
      poItems.forEach(item => {
        if (!isItemUnavailable(item)) {
          newSelectedItems.add(item.item_id);
        }
      });
    }
    setSelectedItems(newSelectedItems);
    
    // Update all items in poItems array
    setPOItems(prevItems => 
      prevItems.map(item => ({ 
        ...item, 
        selected: selectAll && !isItemUnavailable(item) 
      }))
    );
  };


  // Handle GRN quantity changes
  const handleGrnQuantityChange = (field: 'ordered' | 'received' | 'rejected', value: string) => {
    setGrnQuantities(prev => ({
      ...prev,
      [field]: value
    }));
    form.setValue(`${field}_quantity`, value);
  };

  // Handle GRN approval
  const handleApproveGRN = async () => {
    try {
      if (!selectedPO) {
        toast.error("Please select a purchase order first");
        return;
      }

      const selectedPOItems = poItems.filter(item => item.selected);
      if (selectedPOItems.length === 0) {
        toast.error("Please select at least one item to approve GRN");
        return;
      }

      // Mark GRN as approved
      setGrnApproved(true);
      toast.success("GRN Approved");
      
    } catch (error) {
      console.error("Error approving GRN:", error);
      toast.error("Failed to approve GRN");
    }
  };

  // Handler for Select Material form submission
  const handleSelectMaterialSubmit = async (data: any) => {
    try {
      setLoading(true);
      
      // If in edit mode and custom onFormSubmit is provided, use it
      if (isEditMode && onFormSubmit) {
        onFormSubmit(data);
        return;
      }
      
      // Find the selected item
      const selectedItem = items.find(item => String(item.id) === data.item_id);
      if (!selectedItem) {
        toast.error("Selected item not found");
        return;
      }

      const payload = {
        item_code: selectedItem.item_code || "",
        name: selectedItem.name || "",
        purchase_rate: data.purchase_value || selectedItem.purchase_rate || 0,
        mrp: selectedItem.mrp || null,
        gst: data.gst || selectedItem.gst || 0,
        discount: data.discount || selectedItem.discount || 0,
        unit_of_measurement: selectedItem.uom || "",
        quantity: data.quantity || 0,
        supplier_name: (suppliers.find((s: any) => String(s.id) === String(data.supplier_id)) || {}).name || "",
        inward_date: data.inward_date || new Date().toISOString().slice(0, 10),
        inward_location: (locations.find((l: any) => String(l.id) === String(data.inward_location_id)) || {}).name || "",
        supplier_batch_no: data.supplier_batch_no || "",
        self_batch_no: data.self_batch_no || "",
        conversion: "",
        inventory_type_id: 4,
        item_type_id: itemTypeId,
        gross_amount: data.quantity || 0,
        approve_grn: 'no',
        reason_to_dispose: null,
        note: "MATERIAL_ENTRY", // Flag to identify material-based entries
        customer_name: null,
      } as any;

      await createInwardEntry(itemTypeId, payload);
      toast.success("Entry added successfully");
      navigate(redirectPath, { state: { refreshInward: true, tab: "inward_ar" } });
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Failed to add entry");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<z.infer<typeof PurchaseOrderInwardFormSchema>> = async (data) => {
    // If in edit mode and custom onFormSubmit is provided, use it
    if (isEditMode && onFormSubmit) {
      onFormSubmit(data);
      return;
    }
    try {
      setLoading(true);
      
      if (!selectedPO) {
        toast.error("Please select a purchase order");
        return;
      }

      // Get only selected items
      const selectedPOItems = poItems.filter(item => item.selected);
      
      if (selectedPOItems.length === 0) {
        toast.error("Please select at least one item to process");
        return;
      }

      // Create inventory entries and collect their IDs
      const inventoryIds = [];
      
      for (const item of selectedPOItems) {
        const payload = {
          item_code: item.material_code || "",
          name: item.item_name || "",
          purchase_rate: item.unit_price || 0,
          mrp: null,
          gst: data.gst || 0,
          discount: data.discount || 0,
          unit_of_measurement: "",
          quantity: parseFloat(data.quantity || "0"),
          supplier_name: selectedPO.vendor_name || "",
          inward_date: data.inward_date || new Date().toISOString().slice(0, 10),
          inward_location: (locations.find((l: any) => String(l.id) === String(data.inward_location_id)) || {}).name || "",
          supplier_batch_no: data.supplier_batch_no || item.batch_no || "",
          self_batch_no: data.self_batch_no || "",
          conversion: "",
          inventory_type_id: 4,
          item_type_id: itemTypeId,
          gross_amount: parseFloat(data.quantity || "0") * (item.unit_price || 0),
          approve_grn: grnApproved ? 'yes' : 'no',
          reason_to_dispose: null,
          note: "PO_ENTRY", // Flag to identify PO-based entries
          customer_name: null,
        } as any;

        const inventoryResult = await createInwardEntry(itemTypeId, payload);
        // Extract ID from the response - it could be in different formats
        const inventoryId = (inventoryResult as any)?.data?.id || (inventoryResult as any)?.id || (inventoryResult as any)?.data?.insertId || (inventoryResult as any)?.insertId || inventoryResult;
        inventoryIds.push(inventoryId);
      }

      // Create GRN record for the first inventory entry (main GRN)
      if (inventoryIds.length > 0) {
        const grnData = {
          grn_no: data.grn_number || `GRN-${Date.now()}`,
          grn_date: data.grn_date || new Date().toISOString().slice(0, 10),
          purchase_order_no: selectedPO.po_no || (selectedPO.po_id ? selectedPO.po_id.toString() : ''),
          invoice_no: null, // Can be added later if needed
          supplier_name: selectedPO.vendor_name || "",
          transporter_name: data.transporter_name || "",
          approve_grn: grnApproved ? 'yes' : 'no',
          inventory_id: inventoryIds[0], // Link to first inventory entry
          rejected_qty: parseInt(data.rejected_quantity || "0"),
          recieved_qty: parseInt(data.received_quantity || "0"),
          ordered_qty: parseInt(data.ordered_quantity || "0"),
          po_item_id: selectedPOItems[0]?.item_id || null
        };

        await createGRN(grnData);
      }

      // Update purchase order item usage for all selected items
      for (const item of selectedPOItems) {
        try {
          await updatePOItemUsage(
            selectedPO.id, 
            item.item_id, 
            parseFloat(data.quantity || "0")
          );
          console.log(`Updated PO usage for item ${item.item_id} in PO ${selectedPO.id}`);
        } catch (poError) {
          console.error(`Error updating PO usage for item ${item.item_id}:`, poError);
          // Don't fail the entire process for PO usage tracking errors
        }
      }
      
      toast.success(`${selectedPOItems.length} inward entries and GRN created successfully`);
      navigate(redirectPath, { state: { refreshInward: true, tab: "inward_ar" } });
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error("Failed to create inward entries");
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
        <div className="text-red-500 text-center">{error}</div>
        <Button onClick={fetchInitialData} className="mt-4">
          Retry
        </Button>
      </div>
    );
  }

  console.log("PurchaseOrderInwardForm render - entryType:", entryType);
  console.log("PurchaseOrderInwardForm render - selectedPO:", selectedPO);
  console.log("PurchaseOrderInwardForm render - poItems:", poItems);
  console.log("PurchaseOrderInwardForm render - selectedItems:", selectedItems);
  console.log("PurchaseOrderInwardForm render - isEditMode:", isEditMode);
  console.log("PurchaseOrderInwardForm render - initialData:", initialData);

  // Don't render until data is loaded in edit mode
  if (isEditMode && initialLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading edit data...</div>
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
                <span>{isEditMode ? "Edit Entry" : "Add Entry"}</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900">{isEditMode ? "Edit Inward Entry" : "Add Inward Entry"}</h1>
              <p className="text-gray-600 mt-1">Create new inward entry for {itemTypeName.toLowerCase()} inventory</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
      
      {/* Entry Type Selection */}
      <div className="space-y-2 mb-8">
        <label className="text-sm font-semibold text-gray-700 flex items-center">
          <svg className={`w-4 h-4 mr-2 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Select Entry Type *
        </label>
        <Select onValueChange={handleEntryTypeChange} defaultValue={entryType}>
          <SelectTrigger className={`w-80 border-gray-300 ${colorScheme.focusBorder} ${colorScheme.focusRing} transition-all duration-200 shadow-sm`}>
            <SelectValue placeholder="Select entry type" />
          </SelectTrigger>
          <SelectContent className="bg-white border-gray-200 shadow-lg">
            <SelectItem value="Select Material" className={`${colorScheme.hoverBg} cursor-pointer`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-3`}>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-gray-900">Select Material</div>
                  <div className="text-xs text-gray-500">Choose from available materials</div>
                </div>
              </div>
            </SelectItem>
            <SelectItem value="Select from Purchase Order" className={`${colorScheme.hoverBg} cursor-pointer`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 bg-gradient-to-r ${colorScheme.gradientFrom} ${colorScheme.gradientTo} rounded-lg flex items-center justify-center mr-3`}>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <div className="font-medium text-gray-900">Select from Purchase Order</div>
                  <div className="text-xs text-gray-500">Process items from purchase orders</div>
                </div>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Conditionally render the appropriate form */}
      {entryType === "Select Material" ? (
        <ISRMInwardForm
          onSubmit={handleSelectMaterialSubmit}
          raw_materials={items}
          locations={locations}
          suppliers={suppliers}
          onCancel={onCancel || (() => navigate(-1))}
          defaultValues={isEditMode ? {
            item_id: form.getValues("item_id") || "",
            type_id: String(itemTypeId),
            quantity: form.getValues("quantity") || "",
            inward_date: form.getValues("inward_date") || "",
            inward_location_id: form.getValues("inward_location_id") || "",
            supplier_id: form.getValues("supplier_id") || "",
            supplier_batch_no: form.getValues("supplier_batch_no") || "",
            self_batch_no: form.getValues("self_batch_no") || "",
            gst: form.getValues("gst") || "",
            discount: form.getValues("discount") || "",
            purchase_value: form.getValues("purchase_value") || ""
          } : undefined}
        />
      ) : (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

          {/* Purchase Order Selection */}
          <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 ${itemTypeName.toLowerCase() === 'packing material' ? 'bg-orange-100' : 'bg-blue-100'} rounded-lg`}>
                <FileText className={`h-5 w-5 ${colorScheme.iconText}`} />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Purchase Order Selection</h3>
                <p className="text-sm text-gray-600">Select a purchase order to process inward items</p>
              </div>
            </div>
            
            <FormField
              control={form.control}
              name="purchase_order_id"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className={`w-4 h-4 mr-2 ${colorScheme.iconText}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Purchase Order *
                  </FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    handlePurchaseOrderChange(value);
                  }}>
                    <FormControl>
                      <SelectTrigger className={`border-gray-300 ${colorScheme.focusBorder} ${colorScheme.focusRing} transition-all duration-200 shadow-sm`}>
                        <SelectValue placeholder="Select purchase order" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-white border-gray-200 shadow-lg">
                      {purchaseOrders.map((po) => (
                        <SelectItem key={po.id} value={String(po.id)} className={`${colorScheme.hoverBg} cursor-pointer`}>
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center">
                              <div className={`w-8 h-8 bg-gradient-to-r ${colorScheme.gradientFrom} ${colorScheme.gradientTo} rounded-lg flex items-center justify-center mr-3`}>
                                <span className="text-white text-xs font-bold">PO</span>
                              </div>
                              <div>
                                <div className="font-semibold text-gray-900">PO #{po.po_no}</div>
                                <div className="text-sm text-gray-600">{po.vendor_name}</div>
                              </div>
                            </div>
                            <span className={`text-sm font-medium ${colorScheme.iconText}`}>₹{po.calculated_total || 0}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />
          </div>

          {/* Purchase Order Items Table */}
          {poItems.length > 0 && (
            <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 ${itemTypeName.toLowerCase() === 'packing material' ? 'bg-orange-100' : 'bg-blue-100'} rounded-lg`}>
                    <Package className={`h-5 w-5 ${colorScheme.iconText}`} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Purchase Order Items</h3>
                    <p className="text-sm text-gray-600">Select items to process for inward entry</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectAll(true)}
                    disabled={selectedItems.size === poItems.filter(item => !isItemUnavailable(item)).length}
                    className={`border-${itemTypeName.toLowerCase() === 'packing material' ? 'orange' : 'blue'}-200 ${colorScheme.iconText} ${itemTypeName.toLowerCase() === 'packing material' ? 'hover:bg-orange-50' : 'hover:bg-blue-50'}`}
                  >
                    Select All
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleSelectAll(false)}
                    disabled={selectedItems.size === 0}
                    className="border-gray-300 text-gray-600 hover:bg-gray-50"
                  >
                    Select None
                  </Button>
                </div>
              </div>
              <div className="border rounded-lg overflow-hidden shadow-sm">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium w-12">
                        <input
                          type="checkbox"
                          checked={selectedItems.size === poItems.filter(item => !isItemUnavailable(item)).length && poItems.filter(item => !isItemUnavailable(item)).length > 0}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          className="rounded border-white"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Item Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Material Code</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">HSN Code</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Batch No</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Ordered Qty</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Unit Price</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Total</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {poItems.map((item, index) => (
                      <tr key={item.item_id} className={`${index % 2 === 0 ? "bg-white" : "bg-blue-50/30"} hover:bg-blue-50 transition-colors duration-150`}>
                        <td className="px-4 py-3 text-sm">
                          <input
                            type="checkbox"
                            checked={item.selected || false}
                            onChange={(e) => handleItemSelection(item.item_id, e.target.checked)}
                            disabled={isItemUnavailable(item)}
                            className={`rounded border-gray-300 ${isItemUnavailable(item) ? 'opacity-50 cursor-not-allowed' : ''}`}
                          />
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.item_name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.material_code}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.hsn_code}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.batch_no}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{item.ordered_quantity || item.quantity}</td>
                        <td className="px-4 py-3 text-sm font-medium text-blue-600">₹{item.unit_price}</td>
                        <td className="px-4 py-3 text-sm font-medium text-blue-600">₹{(item.quantity * item.unit_price).toFixed(2)}</td>
                        <td className="px-4 py-3 text-sm">
                          {(() => {
                            const itemStatus = getItemStatus(item);
                            return (
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${itemStatus.color}`}>
                                {itemStatus.status}
                              </span>
                            );
                          })()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {selectedItems.size > 0 && (
                <div className="text-sm text-gray-600">
                  {selectedItems.size} item(s) selected for processing
                </div>
              )}
            </div>
          )}

          {/* GRN Details Section */}
          <div className="bg-white rounded-lg border shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">GRN Details</h3>
                  <p className="text-sm text-gray-600">Goods Receipt Note information and quantities</p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowGRN(!showGRN)}
                className="flex items-center gap-2 border-blue-200 text-blue-600 hover:bg-blue-50"
              >
                {showGRN ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {showGRN ? "Hide GRN" : "Show GRN"}
              </Button>
            </div>

            {showGRN && (
              <div className="space-y-6 p-6 border rounded-lg bg-gradient-to-br from-blue-50/50 to-blue-100/30">
                {/* GRN Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <h4 className="font-semibold text-gray-800">GRN Information</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="grn_number"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            GRN No.
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter GRN number" 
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
                      name="grn_date"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            GRN Date
                          </FormLabel>
                          <FormControl>
                            <Input 
                              type="date" 
                              {...field} 
                              className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="transporter_name"
                      render={({ field }) => (
                        <FormItem className="space-y-2">
                          <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                            <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
                            </svg>
                            Transporter Name
                          </FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter transporter name" 
                              {...field} 
                              className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                            />
                          </FormControl>
                          <FormMessage className="text-red-500 text-xs" />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  {/* Quantity Details */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <h4 className="font-semibold text-gray-800">Quantity Details</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={form.control}
                        name="ordered_quantity"
                        render={() => (
                          <FormItem className="space-y-2">
                            <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                              </svg>
                              Ordered Quantity
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="Enter ordered quantity"
                                value={grnQuantities.ordered} 
                                onChange={(e) => handleGrnQuantityChange('ordered', e.target.value)}
                                min="0"
                                className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                              />
                            </FormControl>
                            <FormMessage className="text-red-500 text-xs" />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="received_quantity"
                        render={() => (
                          <FormItem className="space-y-2">
                            <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Received Quantity
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="Enter received quantity"
                                value={grnQuantities.received} 
                                onChange={(e) => handleGrnQuantityChange('received', e.target.value)}
                                min="0"
                                className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                              />
                            </FormControl>
                            <FormMessage className="text-red-500 text-xs" />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="rejected_quantity"
                        render={() => (
                          <FormItem className="space-y-2">
                            <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                              <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                              Rejected Quantity
                            </FormLabel>
                            <FormControl>
                              <Input 
                                type="number"
                                placeholder="Enter rejected quantity"
                                value={grnQuantities.rejected} 
                                onChange={(e) => handleGrnQuantityChange('rejected', e.target.value)}
                                min="0"
                                className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                              />
                            </FormControl>
                            <FormMessage className="text-red-500 text-xs" />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Approve GRN */}
                <div className="space-y-4 p-4 bg-white rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <h4 className="font-semibold text-gray-800">Approve GRN</h4>
                  </div>
                  <Button 
                    type="button"
                    onClick={handleApproveGRN}
                    disabled={grnApproved}
                    className={`w-48 ${grnApproved ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                  >
                    {grnApproved ? 'GRN Approved' : 'Approve'}
                  </Button>
                </div>
              </div>
            )}

            {/* Additional Details */}
            <div className="space-y-4 p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <h4 className="font-semibold text-gray-800">Additional Details</h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                        </svg>
                        {entryType === "Select from Purchase Order"
                          ? "Accepted Quantity *"
                          : "Quantity *"}
                      </FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter quantity" 
                          type="number" 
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
                          className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                        />
                      </FormControl>
                      <FormMessage className="text-red-500 text-xs" />
                    </FormItem>
                  )}
                />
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm">
                            <SelectValue placeholder="Select location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-white border-gray-200 shadow-lg">
                          {locations.map((location) => (
                            <SelectItem key={location.id} value={location.id} className="hover:bg-purple-50 cursor-pointer">
                              <div className="flex items-center">
                                <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                                {location.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-red-500 text-xs" />
                    </FormItem>
                  )}
                />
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm">
                            <SelectValue placeholder="Select supplier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-white border-gray-200 shadow-lg">
                          {suppliers.map((supplier) => (
                            <SelectItem key={supplier.id} value={supplier.id} className="hover:bg-indigo-50 cursor-pointer">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center mr-3">
                                  <span className="text-white text-xs font-bold">{(supplier.name || 'S').charAt(0)}</span>
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900">{supplier.name || 'Unknown Supplier'}</div>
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
                  {loading ? "Submitting..." : "Submit Entry"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      )}
          </div>
        </div>
      </div>
    </div>
  );
}
