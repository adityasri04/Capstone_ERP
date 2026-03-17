import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable";
import { disposedCols } from "./disposedCols";
import { getInwardEntries, getUsedEntries, deleteInventoryEntry, deleteInventoryByBatch, getDisposedEntries, getClosingStock } from "@/lib/api";
import { toast } from "sonner";

export default function RawMaterialMain() {
  const [data, setData] = useState<InventoryStockRawMaterial[]>([]);
  const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
  const [loading, setLoading] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();
  const defaultTab = location.state?.tab || "closing_stock";
  const [tab, setTab] = useState(defaultTab);
  const [usedData, setUsedData] = useState<any[]>([]);
  const [loadingUsed, setLoadingUsed] = useState(false);
  const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);

  // Handle refresh from navigation state
  useEffect(() => {
    if (location.state?.refreshInward || location.state?.refreshUsed) {
      setRefresh((r) => r + 1);
      // Clear the state to prevent infinite refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
    if (location.state?.tab) {
      setTab(location.state.tab);
      navigate(location.pathname, { replace: true, state: {} });
    }
    if (location.state?.refreshDisposed) {
      // After disposed edits, refetch everything to refresh closing stock math
      fetchAll();
      // Clear the state to prevent infinite refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  // Handle refresh from custom events (edit forms)
  useEffect(() => {
    const handleInventoryUpdate = (event: CustomEvent) => {
      const { itemTypeId } = event.detail;
      if (itemTypeId === 1) { // Raw Material item type
        setRefresh((r) => r + 1);
        toast.success("Inventory data refreshed");
      }
    };

    window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
    
    return () => {
      window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
    };
  }, []);



  function computeClosing(inward: any[] = [], used: any[] = [], disposed: any[] = []) {
    const map = new Map<string, any>();
    const add = (name: any, batch: any, qty: number) => {
      const key = String(batch ?? "");
      if (!key) return;
      const entry = map.get(key) || { id: key, Name: name || "", "Batch No.": key, Quantity: 0 };
      entry.Quantity = (entry.Quantity || 0) + (Number(qty) || 0);
      map.set(key, entry);
    };
    inward.forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Qty || r.Quantity || r.gross_amount || 0));
    used.forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r["Qty Used"] || r.gross_amount || r.quantity || 0)));
    disposed.forEach((r: any) => add(r.item_name || r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r.quantity || r.Quantity || r.gross_amount || 0)));
    return Array.from(map.values());
  }

  async function fetchAll() {
    setLoading(true);
    try {
      const [inward, used, closing, disposed] = await Promise.all([
        getInwardEntries(1),
        getUsedEntries(1),
        getClosingStock(1),
        getDisposedEntries("1")
      ]);
      setData(inward || []);
      setUsedData(used ?? []);
      setDisposedData(disposed ?? []);
      if (Array.isArray(closing)) {
        setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      } else {
        setClosingStockData(computeClosing(inward || [], used || [], disposed || []));
      }
    } catch (err) {
      console.error("Error fetching Raw Material inventory data:", err);
      setData([]);
      setUsedData([]);
      setClosingStockData([]);
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    fetchAll();
  }, [refresh]);

  useEffect(() => {
    async function fetchUsed() {
      setLoadingUsed(true);
      try {
        const result = await getUsedEntries(1); // item_type_id = 1 for Raw Material
        setUsedData(result ?? []);
      } catch (err) {
        setUsedData([]);
      } finally {
        setLoadingUsed(false);
      }
    }
    fetchUsed();
  }, [refresh]);

  useEffect(() => {
    function handleRefresh() {
      setRefresh((r) => r + 1);
    }
    window.addEventListener("inwardARAdded", handleRefresh);
    return () => window.removeEventListener("inwardARAdded", handleRefresh);
  }, []);

  function onEditUsed(id: string) {
    navigate("/inventory-stock/raw-material/used/edit/" + id);
  }

  function onEditInward(id: string) {
            navigate("/inventory-stock/raw-material/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/raw-material/disposed/edit/" + id);
  }


  async function onDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this entry? This will also delete any associated GRN records.")) return;
    try {
      await deleteInventoryEntry(id);
      toast.success("Entry and associated GRN records deleted successfully");
      setRefresh((r) => r + 1);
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
      // Trigger refresh to update closing stock
      setRefresh((r) => r + 1);
    } catch (e) {
      console.error(e);
      toast.error("Failed to delete disposed entry");
    }
  }

  // Delete for closing stock: delete by batch number across inventory for raw materials
  async function onDeleteClosing(_id: string, batchNo?: string) {
    const batch = batchNo || _id;
    if (!batch) return;
    if (!window.confirm(`Delete all entries for batch ${batch}?`)) return;
    try {
      await deleteInventoryByBatch(1, batch);
      // Refresh lists
      const [inward, used, closing, disposed] = await Promise.all([
        getInwardEntries(1),
        getUsedEntries(1),
        getClosingStock(1),
        getDisposedEntries("1")
      ]);
      setData(inward || []);
      setUsedData(used ?? []);
      setDisposedData(disposed ?? []);
      if (Array.isArray(closing)) {
        setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      } else {
        setClosingStockData(computeClosing(inward || [], used || [], disposed || []));
      }
    } catch (e) {
      console.error(e);
    }
  }

  const cols1 = closingStockCols(onDeleteClosing);
  const cols2 = inwardARCols(onEditInward, onDelete);
  const cols3 = usedCols(onEditUsed, onDelete);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-blue-600 tracking-wide uppercase">Inventory & Stock</p>
              
              <h1 className="text-3xl font-bold text-gray-900">Raw Material Inventory</h1>
              <p className="text-gray-600 mt-1">Track and manage raw material stock levels and movements</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8 bg-gray-100 p-1 rounded-xl">
                <TabsTrigger 
                  value="closing_stock" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="inward_ar" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="used" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H3" />
                  </svg>
                  <span>Used</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="disposed" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Disposed</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="closing_stock" className="mt-0">
                <ClosingStockTable columns={cols1} data={closingStockData ?? []} />
              </TabsContent>

              <TabsContent value="inward_ar" className="mt-0">
                <div className="flex items-center justify-between mb-6">
                  {/* <button 
                    onClick={() => navigate("inward-ar/add")}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Add Inward</span>
                  </button> */}
                </div>
                <InwardARTable
                  columns={cols2}
                  data={data ?? []}
                  isLoading={loading}
                  onAddItem={() => navigate("inward-ar/add")}
                />
              </TabsContent>

              <TabsContent value="used" className="mt-0">
                <div className="flex items-center justify-between mb-6">
                  {/* <button 
                    onClick={() => navigate("used/add")}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Add Usage</span>
                  </button> */}
                </div>
                <UsedTable
                  columns={cols3}
                  data={usedData}
                  isLoading={loadingUsed}
                  onAddItem={() => navigate("used/add")}
                />
              </TabsContent>

              <TabsContent value="disposed" className="mt-0">
                <div className="flex items-center justify-between mb-6">
                  {/* <button 
                    onClick={() => navigate("disposed/add")}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Add Disposal</span>
                  </button> */}
                </div>
                <DisposedTable 
                  columns={disposedCols(onEditDisposed, onDeleteDisposed)} 
                  data={disposedData} 
                  onAddItem={() => navigate("disposed/add")}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
