import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable";
import { disposedCols } from "./disposedCols";
import { getUsedEntries, getInwardEntries, deleteInventoryEntry, deleteInventoryByBatch, getDisposedEntries, getClosingStock } from "@/lib/api";
import { toast } from "sonner";

export default function PackingMaterialMain() {
  console.log("PackingMaterialMain component rendering");
  
  const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
  const [inwardData, setInwardData] = useState<InventoryStockRawMaterial[]>([]);
  const [usedData, setUsedData] = useState<InventoryStockRawMaterial[]>([]);
  const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);


  const navigate = useNavigate();
  const location = useLocation();

  const fetchAll = useCallback(async () => {
    console.log("Fetching data for packing material main page...");
    
    try {
      const [inwardResult, usedResult, closingResult, disposedResult] = await Promise.all([
        getInwardEntries(7),
        getUsedEntries(7),
        getClosingStock(7),
        getDisposedEntries("7")
      ]);
      console.log("Inward data loaded:", inwardResult?.length || 0, "items");
      console.log("Used data loaded:", usedResult?.length || 0, "items");
      console.log("Disposed data loaded:", disposedResult?.length || 0, "items");
      setInwardData(inwardResult || []);
      setUsedData(usedResult || []);
      setDisposedData(disposedResult || []);
      if (Array.isArray(closingResult)) {
        setClosingStockData(closingResult.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      } else {
        // Fallback: compute Inward - Used - Disposed grouped by self_batch_no
        const map = new Map<string, any>();
        const add = (name: any, batch: any, qty: number) => {
          const key = String(batch ?? "");
          if (!key) return;
          const entry = map.get(key) || { id: key, Name: name || "", "Batch No.": key, Quantity: 0 };
          entry.Quantity = (entry.Quantity || 0) + (Number(qty) || 0);
          map.set(key, entry);
        };
        (inwardResult || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Qty || r.Quantity || r.gross_amount || 0));
        (usedResult || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r["Qty Used"] || r.gross_amount || r.quantity || 0)));
        (disposedResult || []).forEach((r: any) => add(r.item_name || r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r.quantity || r.Quantity || r.gross_amount || 0)));
        setClosingStockData(Array.from(map.values()));
      }
    } catch (err) {
      console.error("Error fetching data for packing material:", err);
      setInwardData([]);
      setUsedData([]);
      setDisposedData([]);
      setClosingStockData([]);
    }
  }, []);

  // Handle refresh from navigation state
  useEffect(() => {
    if (location.state?.refreshInward || location.state?.refreshUsed) {
      fetchAll();
      // Clear the state to prevent infinite refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
    if (location.state?.refreshDisposed) {
      // Refetch everything so closing stock reflects disposed updates
      fetchAll();
      // Clear the state to prevent infinite refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname, fetchAll]);



  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Handle refresh from custom events (edit forms)
  useEffect(() => {
    const handleInventoryUpdate = (event: CustomEvent) => {
      const { itemTypeId, action, entryId } = event.detail;
      if (itemTypeId === 7) { // Packing Material item type
        console.log(`Inventory update event received: ${action} for entry ${entryId}`);
        fetchAll();
        toast.success("Inventory data refreshed");
      }
    };

    window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
    
    return () => {
      window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
    };
  }, [fetchAll]);
  
  function onEditUsed(id: string) {
    navigate("/inventory-stock/packing-material/used/edit/" + id);
  }

  function onEditInward(id: string) {
    navigate("/inventory-stock/packing-material/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/packing-material/disposed/edit/" + id);
  }


  async function onDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await deleteInventoryEntry(id);
      toast.success("Entry deleted successfully");
      // Refetch all data after deletion
      fetchAll();
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete entry");
    }
  }

  async function onDeleteDisposed(id: string) {
    if (!window.confirm("Are you sure you want to delete this disposed entry?")) return;
    try {
      await deleteInventoryEntry(id);
      toast.success("Disposed entry deleted successfully");
      // Refetch all data after deletion to update closing stock calculations
      fetchAll();
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete disposed entry");
    }
  }

  async function onDeleteClosing(_id: string, batchNo?: string) {
    const batch = batchNo || _id;
    if (!batch) return;
    if (!window.confirm(`Delete all entries for batch ${batch}?`)) return;
    try {
      await deleteInventoryByBatch(7, batch);
      toast.success("Batch deleted successfully");
      // Refetch all data after deletion
      fetchAll();
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete batch");
    }
  }

  const cols1 = closingStockCols(onDeleteClosing);
  const cols2 = inwardARCols(onEditInward, onDelete);
  const cols3 = usedCols(onEditUsed, onDelete);
  
  const cols4 = disposedCols(onEditDisposed, onDeleteDisposed);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-orange-600 tracking-wide uppercase">Inventory & Stock</p>
             
              <h1 className="text-3xl font-bold text-gray-900">Packing Material Inventory</h1>
              <p className="text-gray-600 mt-1">Track and manage packing material stock levels and movements</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <Tabs defaultValue="closing_stock" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8 bg-gray-100 p-1 rounded-xl">
                <TabsTrigger 
                  value="closing_stock" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="inward_ar" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="used" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H3" />
                  </svg>
                  <span>Used</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="disposed" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-orange-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Disposed</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="closing_stock" className="mt-0">
                <ClosingStockTable columns={cols1} data={closingStockData ?? []} onAddItem={() => navigate("closing-stock/add")} />
              </TabsContent>

              <TabsContent value="inward_ar" className="mt-0">
                <InwardARTable
                  columns={cols2}
                  data={inwardData ?? []}
                  onAddItem={() => {
                    console.log("Add button clicked - navigating to packing material inward add");
                    navigate("/inventory-stock/packing-material/inward-ar/add");
                  }}
                />
              </TabsContent>

              <TabsContent value="used" className="mt-0">
                <UsedTable
                  columns={cols3}
                  data={usedData ?? []}
                  onAddItem={() => {
                    console.log("Add button clicked - navigating to packing material used add");
                    navigate("/inventory-stock/packing-material/used/add");
                  }}
                />
              </TabsContent>

              <TabsContent value="disposed" className="mt-0">
                <DisposedTable columns={cols4} data={disposedData ?? []} onAddItem={() => navigate("disposed/add")} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}