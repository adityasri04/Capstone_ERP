import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getInventoryById, getGRNByInventoryId, updateInventoryEntry, updateGRN, getAllPurchaseOrders, getPOItems, getLocations, getVendors, getItems } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";

interface InventoryData {
  id: number;
  name: string;
  item_code: string;
  quantity?: number;
  inward_quantity?: number;
  purchase_rate: number;
  supplier_name: string;
  inward_date: string;
  inward_location: string;
  supplier_batch_no: string;
  self_batch_no: string;
  note: string;
  gst: number;
  discount: number;
  gross_amount: number;
  approve_grn: string;
  purchase_order_id?: string;
}

interface GRNData {
  id: number;
  grn_no: string;
  grn_date: string;
  purchase_order_no: string;
  invoice_no: string;
  supplier_name: string;
  transporter_name: string;
  approve_grn: 'yes' | 'no';
  inventory_id: number;
  rejected_qty: number;
  recieved_qty: number;
  ordered_qty: number;
  po_item_id: number;
}

export default function InwardAREdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  // const [searchParams] = useSearchParams();
  // const entryType = searchParams.get('type'); // 'po' or 'material' - unused for now
  
  // Add a key to force re-mount when navigating back to edit form
  const [refreshKey, setRefreshKey] = useState(0);
  
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  const [grnData, setGrnData] = useState<GRNData | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [poItems, setPOItems] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [items, setItems] = useState<any[]>([]);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  // Timeout effect for PO data loading
  useEffect(() => {
    if (inventoryData?.note === "PO_ENTRY" && !loadingError && (!purchaseOrders.length || !poItems.length)) {
      const timeout = setTimeout(() => {
        console.log("Loading timeout reached, showing form with warning");
        setLoadingTimeout(true);
      }, 5000); // 5 second timeout
      
      return () => clearTimeout(timeout);
    }
  }, [inventoryData?.note, loadingError, purchaseOrders.length, poItems.length]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setLoadingError(null);
        
        // Reset all state to ensure clean start
        setInventoryData(null);
        setGrnData(null);
        setPurchaseOrders([]);
        setPOItems([]);
        setLocations([]);
        setSuppliers([]);
        setItems([]);
        
        // Fetch inventory data
        const inventory = await getInventoryById(Number(id), 1); // item_type_id = 1 for Raw Material
        console.log("=== INVENTORY DATA DEBUG ===");
        console.log("Fetched inventory data:", inventory);
        console.log("Inventory note field:", inventory?.note);
        console.log("Note type:", typeof inventory?.note);
        console.log("Note value:", JSON.stringify(inventory?.note));
        console.log("Is PO entry?", inventory?.note === "PO_ENTRY");
        console.log("Strict comparison:", inventory?.note === "PO_ENTRY");
        console.log("Loose comparison:", inventory?.note == "PO_ENTRY");
        console.log("=== END INVENTORY DATA DEBUG ===");
        
        if (!inventory) {
          throw new Error("Inventory entry not found");
        }
        
        setInventoryData(inventory);
        
        // Fetch all required data in parallel for maximum speed
        console.log("Fetching all data in parallel for faster loading...");
        
        // Prepare all API calls
        const baseApiCalls = [
          getAllPurchaseOrders().catch(err => { console.error("Error fetching purchase orders:", err); return []; }),
          getLocations().catch(err => { console.error("Error fetching locations:", err); return []; }),
          getVendors().catch(err => { console.error("Error fetching vendors:", err); return []; }),
          getItems({ item_type: 1 }).catch(err => { console.error("Error fetching items:", err); return []; }) // Raw Material
        ];

        // Add GRN call if this is a PO entry
        if (inventory?.note === "PO_ENTRY") {
          baseApiCalls.push(
            getGRNByInventoryId(Number(id)).catch(err => { console.error("Error fetching GRN:", err); return null; })
          );
        }

        // Execute all base API calls in parallel
        const baseResults = await Promise.all(baseApiCalls);
        const [purchaseOrdersData, locationsData, suppliersData, itemsData, grnData] = baseResults;
        
        // Set basic data immediately
        setPurchaseOrders(purchaseOrdersData || []);
        setLocations((locationsData || []).map((l: any) => ({ 
          id: String(l.id ?? l.location_id ?? ""), 
          name: l.name ?? l.location_name ?? "" 
        })));
        setSuppliers((suppliersData || []).map((v: any) => ({ 
          id: String(v.id ?? v.vendor_id ?? ""), 
          name: v.name ?? v.company_name ?? v.name_of_company ?? "" 
        })));
        setItems((itemsData || []).map((item: any) => ({
          id: String(item.item_id ?? item.id),
          name: item.item_name ?? item.name,
          item_code: item.item_code ?? item.code,
          uom: item.unit_of_measurement,
          purchase_rate: item.purchase_rate,
          mrp: item.mrp,
          gst: item.gst,
          discount: item.discount
        })));
        
        // Handle PO-specific data if available (GRN data was fetched in parallel)
        if (inventory?.note === "PO_ENTRY" && grnData) {
          console.log("Processing PO-specific data...");
          setGrnData(grnData);

          if (grnData.purchase_order_no && grnData.purchase_order_no !== "NaN" && !isNaN(Number(grnData.purchase_order_no))) {
            console.log("Fetching PO items for PO:", grnData.purchase_order_no);
            
            // Fetch PO items asynchronously (don't block the form rendering)
            getPOItems(String(grnData.purchase_order_no))
              .then(poItemsData => {
                console.log("PO Items fetched successfully:", poItemsData?.length || 0, "items");
                if (Array.isArray(poItemsData) && poItemsData.length > 0) {
                  // Mark items as selected if they match the current inventory entry
                  const itemsWithSelection = poItemsData.map((item: any) => ({
                    ...item,
                    selected: item.item_code === inventoryData?.item_code || item.name === inventoryData?.name
                  }));
                  console.log("Items with selection state:", itemsWithSelection);
                  setPOItems(itemsWithSelection);
                } else {
                  console.warn("No PO items found for PO:", grnData.purchase_order_no);
                  setPOItems([]);
                }
              })
              .catch(err => {
                console.error("Error fetching PO items:", err);
                setPOItems([]);
              });

            // Update inventory data with purchase order info
            setInventoryData(prev => prev ? {
              ...prev,
              purchase_order_id: grnData.purchase_order_no
            } : null);
          } else {
            console.warn("Invalid purchase order number in GRN data:", grnData.purchase_order_no);
            setPOItems([]);
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        console.error("Error details:", error);
        console.error("Error type:", typeof error);
        console.error("Error response:", (error as any)?.response);
        
        // More robust error handling
        let errorMessage = 'Unknown error';
        if (error instanceof Error) {
          errorMessage = error.message;
        } else if ((error as any)?.response?.data?.message) {
          errorMessage = (error as any).response.data.message;
        } else if ((error as any)?.message) {
          errorMessage = (error as any).message;
        }
        
        console.error("Final error message:", errorMessage);
        toast.error(`Failed to load entry data: ${errorMessage}`);
        setLoadingError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      // Increment refresh key to force re-mount
      setRefreshKey(prev => prev + 1);
      fetchData();
    }
  }, [id]);

  const handleFormSubmit = async (formData: any) => {
    try {
      // Determine if this is a PO entry or Material entry
      const isPOEntry = inventoryData?.note === "PO_ENTRY";
      
      // Update inventory entry with different field mapping based on entry type
      const inventoryUpdateData = isPOEntry ? {
        // PO Entry fields (from PurchaseOrderInwardForm)
        name: formData.name || inventoryData?.name,
        item_code: formData.item_code || inventoryData?.item_code,
        quantity: formData.quantity || inventoryData?.quantity,
        purchase_rate: formData.purchase_rate || inventoryData?.purchase_rate,
        supplier_name: formData.supplier_name || inventoryData?.supplier_name,
        inward_date: formData.inward_date || inventoryData?.inward_date,
        inward_location: formData.inward_location || inventoryData?.inward_location,
        supplier_batch_no: formData.supplier_batch_no || inventoryData?.supplier_batch_no,
        self_batch_no: formData.self_batch_no || inventoryData?.self_batch_no,
        gst: formData.gst || inventoryData?.gst,
        discount: formData.discount || inventoryData?.discount,
        gross_amount: formData.gross_amount || inventoryData?.gross_amount,
        approve_grn: formData.approval || inventoryData?.approve_grn,
        inventory_type_id: 4, // Required for quantity update - 4 = inward entries
      } : {
        // Material Entry fields (from ISRMInwardForm)
        name: inventoryData?.name, // Keep existing name
        item_code: inventoryData?.item_code, // Keep existing item_code
        quantity: formData.quantity || inventoryData?.quantity,
        purchase_rate: inventoryData?.purchase_rate, // Keep existing purchase_rate
        supplier_name: (() => {
          // Find supplier name by ID
          const supplier = suppliers.find(s => s.id === formData.supplier_id);
          return supplier?.name || inventoryData?.supplier_name;
        })(),
        inward_date: formData.inward_date || inventoryData?.inward_date,
        inward_location: (() => {
          // Find location name by ID
          const location = locations.find(l => l.id === formData.inward_location_id);
          return location?.name || inventoryData?.inward_location;
        })(),
        supplier_batch_no: formData.supplier_batch_no || inventoryData?.supplier_batch_no,
        self_batch_no: formData.self_batch_no || inventoryData?.self_batch_no,
        gst: formData.gst || inventoryData?.gst,
        discount: formData.discount || inventoryData?.discount,
        gross_amount: formData.purchase_value || inventoryData?.gross_amount, // Map purchase_value to gross_amount
        approve_grn: inventoryData?.approve_grn, // Keep existing approve_grn
        inventory_type_id: 4, // Required for quantity update - 4 = inward entries
      };

      await updateInventoryEntry(Number(id), inventoryUpdateData);

      // If this is a PO entry and has GRN data, update GRN
      if (grnData && formData.grn_number) {
        const grnUpdateData = {
          grn_no: formData.grn_number,
          grn_date: formData.grn_date,
          transporter_name: formData.transporter_name,
          approve_grn: formData.approval,
          inventory_id: grnData.inventory_id, // Preserve existing inventory_id
          rejected_qty: parseInt(formData.rejected_quantity || "0"),
          recieved_qty: parseInt(formData.received_quantity || "0"),
          ordered_qty: parseInt(formData.ordered_quantity || "0"),
        };

        await updateGRN(grnData.id, grnUpdateData);
      }

      toast.success("Entry updated successfully");
      
      // Refresh the main inventory page to show updated data
      window.dispatchEvent(new CustomEvent('inventoryUpdated', { 
        detail: { 
          itemTypeId: 1, 
          action: 'update',
          entryId: id 
        } 
      }));
      
      navigate(`/inventory-stock/raw-material`, { state: { tab: "inward_ar", refreshInward: true } });
    } catch (error) {
      console.error("Error updating entry:", error);
      toast.error("Failed to update entry");
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (!inventoryData) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Entry not found</div>
        </div>
      </div>
    );
  }

  // Additional check to ensure we have the required data for PO entries
  // Only show loading if we're still fetching data and haven't encountered an error
  // Also add a timeout to prevent infinite loading
  
  if (inventoryData.note === "PO_ENTRY" && loading && !loadingError && !loadingTimeout) {
    console.log("=== PO DATA LOADING DEBUG ===");
    console.log("inventoryData.note:", inventoryData.note);
    console.log("purchaseOrders.length:", purchaseOrders.length);
    console.log("poItems.length:", poItems.length);
    console.log("purchaseOrders:", purchaseOrders);
    console.log("poItems:", poItems);
    console.log("grnData:", grnData);
    console.log("loadingError:", loadingError);
    console.log("=== END PO DATA LOADING DEBUG ===");
    
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-lg">Loading PO data...</div>
            <div className="text-sm text-gray-500 mt-2">
              Purchase Orders: {purchaseOrders.length}, PO Items: {poItems.length}
            </div>
            {loadingError && (
              <div className="text-sm text-red-500 mt-2">
                Error: {loadingError}
              </div>
            )}
            <div className="text-xs text-gray-400 mt-4">
              If this takes too long, check the console for debug information
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If we have an error or missing PO data, show a warning but still render the form
  if (inventoryData.note === "PO_ENTRY" && (loadingError || loadingTimeout)) {
    console.log("=== PO DATA ERROR/TIMEOUT - RENDERING FORM WITH WARNING ===");
    console.log("Error:", loadingError);
    console.log("Timeout:", loadingTimeout);
    console.log("Purchase Orders:", purchaseOrders.length);
    console.log("PO Items:", poItems.length);
  }

  // Prepare initial form data with all prefetched data
  console.log("=== FORM DATA PREPARATION DEBUG ===");
  console.log("Preparing initial form data...");
  console.log("Inventory data for form:", inventoryData);
  console.log("Inventory note field:", inventoryData?.note);
  console.log("Note comparison result:", inventoryData.note === "PO_ENTRY");
  console.log("GRN data for form:", grnData);
  console.log("PO Items for form:", poItems);
  console.log("Purchase Orders for form:", purchaseOrders);
  console.log("=== END FORM DATA PREPARATION DEBUG ===");
  
  const initialFormData = {
    entry_type: inventoryData.note === "PO_ENTRY" ? "Select from Purchase Order" : "Select Material",
    item_id: (() => {
      // Find the correct item ID by matching item_code with the items array
      const matchingItem = items.find(item => 
        item.item_code === inventoryData.item_code || 
        item.id === inventoryData.item_code ||
        item.name === inventoryData.name
      );
      console.log("Mapping item_id for Material entry:", {
        inventoryItemCode: inventoryData.item_code,
        inventoryName: inventoryData.name,
        matchingItem: matchingItem,
        itemsLength: items.length
      });
      return matchingItem?.id || inventoryData.item_code || "";
    })(),
    name: inventoryData.name || "",
    quantity: (inventoryData.quantity || inventoryData.inward_quantity || 0).toString(),
    purchase_rate: (inventoryData.purchase_rate || 0).toString(),
    supplier_name: inventoryData.supplier_name || "",
    inward_date: inventoryData.inward_date ? new Date(inventoryData.inward_date).toISOString().slice(0, 10) : "",
    inward_location: inventoryData.inward_location || "",
    supplier_batch_no: inventoryData.supplier_batch_no || "",
    self_batch_no: inventoryData.self_batch_no || "",
    gst: inventoryData.gst?.toString() || "0",
    discount: inventoryData.discount?.toString() || "0",
    gross_amount: inventoryData.gross_amount?.toString() || "0",
    // Map names to IDs for form fields
    inward_location_id: (() => {
      const location = locations.find(l => l.name === inventoryData.inward_location);
      console.log("Mapping location:", inventoryData.inward_location, "to ID:", location?.id);
      return location?.id?.toString() || "";
    })(),
    supplier_id: (() => {
      // More robust supplier mapping - check multiple possible field matches
      const norm = (s: any) => String(s ?? "").trim().toLowerCase();
      const supplier = suppliers.find((s: any) => 
        norm(s.name) === norm(inventoryData.supplier_name) ||
        norm(s.company_name) === norm(inventoryData.supplier_name) ||
        norm(s.name_of_company) === norm(inventoryData.supplier_name)
      );
      console.log("Mapping supplier:", inventoryData.supplier_name, "to ID:", supplier?.id);
      console.log("Available suppliers:", suppliers.map(s => ({ id: s.id, name: s.name, company_name: s.company_name, name_of_company: s.name_of_company })));
      return supplier?.id?.toString() || "";
    })(),
    purchase_value: inventoryData.gross_amount?.toString() || "0",
    approval: inventoryData.approve_grn || "no",
    // GRN data (if available)
    grn_number: grnData?.grn_no || "",
    grn_date: grnData?.grn_date ? new Date(grnData.grn_date).toISOString().slice(0, 10) : "",
    transporter_name: grnData?.transporter_name || "",
    ordered_quantity: grnData?.ordered_qty?.toString() || "0",
    received_quantity: grnData?.recieved_qty?.toString() || "0",
    rejected_quantity: grnData?.rejected_qty?.toString() || "0",
    // Purchase Order data (if available) - get from GRN data
    purchase_order_id: (grnData?.purchase_order_no && grnData.purchase_order_no !== "NaN" && !isNaN(Number(grnData.purchase_order_no))) ? grnData.purchase_order_no : "",
    // Prefetched dropdown data
    purchaseOrders: purchaseOrders,
    poItems: poItems,
    locations: locations,
    suppliers: suppliers,
    items: items,
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Edit Entry</h1>
      </div>

      {/* Entry Type Badge */}
      <div className="mb-6">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          inventoryData.note === "PO_ENTRY" 
            ? "bg-blue-100 text-blue-800" 
            : "bg-green-100 text-green-800"
        }`}>
          {inventoryData.note === "PO_ENTRY" ? "Purchase Order Entry" : "Material Entry"}
        </span>
      </div>


      {/* Form */}
      <PurchaseOrderInwardForm
        key={refreshKey} // Force re-mount when refreshKey changes
        itemTypeId={1} // Raw Material
      itemTypeName="Raw Material"
        initialData={initialFormData}
        onCancel={() => navigate(-1)}
        onFormSubmit={handleFormSubmit}
        isEditMode={true}
      />
    </div>
  );
}