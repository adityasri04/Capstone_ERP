import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { recoveryCols } from "./recoveryCols";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable";
import { RecoveryTable } from "@/components/tables/recoveryTable";
import { disposedCols } from "./disposedCols";
import { getInwardEntries, getUsedEntries, deleteInventoryEntry, deleteInventoryByBatch, getDisposedEntries, getClosingStock, getRecoveryEntries } from "@/lib/api";
import { toast } from "sonner";

export default function PackedGoodsMain() {
    const [inwardData, setInwardData] = useState<InventoryStockRawMaterial[]>([]);
    const [usedData, setUsedData] = useState<InventoryStockRawMaterial[]>([]);
    const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
    const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);
    const [recoveryData, setRecoveryData] = useState<InventoryStockRawMaterial[]>([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const defaultTab = location.state?.tab || "closing_stock";
    const [tab, setTab] = useState(defaultTab);
    const hasRefetchedInward = useRef(false);
    const hasRefetchedUsed = useRef(false);
    const hasRefetchedDisposed = useRef(false);
    const hasRefetchedRecovery = useRef(false);

    function computeClosing(inward: any[] = [], used: any[] = [], disposed: any[] = [], recovery: any[] = []) {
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
      recovery.forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Quantity || r.Qty || r.gross_amount || 0));
      return Array.from(map.values());
    }

    async function fetchAll() {
      console.log("fetchAll() called - fetching all Packed Goods data");
      setLoading(true);
      try {
        const [inward, used, disposed, recovery, closing] = await Promise.all([
          getInwardEntries(8),
          getUsedEntries(8),
          getDisposedEntries("8"), // item_type_id = 8 for Packed Goods
          getRecoveryEntries(8),
          getClosingStock(8)
        ]);
        console.log("Recovery data fetched:", recovery);
        console.log("Recovery data length:", recovery?.length);
        setInwardData(inward || []);
        setUsedData(used || []);
        setDisposedData(disposed || []);
        setRecoveryData(recovery || []);
        console.log("Recovery data state updated");
        if (Array.isArray(closing)) {
          setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
        } else {
          setClosingStockData(computeClosing(inward || [], used || [], disposed || [], recovery || []));
        }
      } catch (error) {
        console.error("Error in fetchAll:", error);
        setInwardData([]);
        setUsedData([]);
        setDisposedData([]);
        setClosingStockData([]);
      } finally {
        setLoading(false);
      }
    }

    useEffect(() => {
      fetchAll();
    }, []);

    // Handle refresh from navigation state
    useEffect(() => {
      if (location.state?.refreshInward && !hasRefetchedInward.current) {
        fetchAll();
        hasRefetchedInward.current = true;
        // Clear the state so it doesn't refetch again on next mount
        window.history.replaceState({}, document.title);
      }
      if (location.state?.tab) {
        setTab(location.state.tab);
        navigate(location.pathname, { replace: true, state: {} });
      }
      if (location.state?.refreshDisposed && !hasRefetchedDisposed.current) {
        // After disposed edits, refetch everything to refresh closing stock math
        fetchAll();
        hasRefetchedDisposed.current = true;
        // Clear the state to prevent infinite refresh
        navigate(location.pathname, { replace: true, state: {} });
      }
    }, [location.state, navigate, location.pathname]);


    useEffect(() => {
      if (location.state?.refreshUsed && !hasRefetchedUsed.current) {
        fetchAll();
        hasRefetchedUsed.current = true;
        // Clear the state so it doesn't refetch again on next mount
        window.history.replaceState({}, document.title);
      }
    }, [location.state]);

    useEffect(() => {
      console.log("Location state changed:", location.state);
      if (location.state?.refreshRecovery && !hasRefetchedRecovery.current) {
        console.log("Triggering refreshRecovery - calling fetchAll()");
        fetchAll();
        hasRefetchedRecovery.current = true;
        // Clear the state after a short delay to ensure the refresh happens
        setTimeout(() => {
          window.history.replaceState({}, document.title);
        }, 100);
      }
    }, [location.state]);



    useEffect(() => {
      if (inwardData) {
        console.log("Inward table data:", inwardData);
      }
    }, [inwardData]);

    useEffect(() => {
      if (usedData) {
        console.log("Used table data:", usedData);
      }
    }, [usedData]);

    useEffect(() => {
      if (recoveryData) {
        console.log("Recovery table data updated:", recoveryData);
        console.log("Recovery table data length:", recoveryData.length);
      }
    }, [recoveryData]);

    // Handle refresh from custom events (edit forms)
    useEffect(() => {
      const handleInventoryUpdate = (event: CustomEvent) => {
        const { itemTypeId, action, entryId } = event.detail;
        if (itemTypeId === 8) { // Packed Goods item type
          console.log(`Inventory update event received: ${action} for entry ${entryId}`);
          fetchAll();
          toast.success("Inventory data refreshed");
        }
      };

      window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      
      return () => {
        window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      };
    }, []);

    function onEditUsed(id: string) {
        navigate("/inventory-stock/packed-goods/used/edit/" + id);
      }
      function onEditRecovery(id: string) {
        navigate("/inventory-stock/packed-goods/recovery/edit/" + id);
      }

        function onEditInward(id: string) {
    navigate("/inventory-stock/packed-goods/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/packed-goods/disposed/edit/" + id);
  }


      async function onDelete(id: string) {
        if (!window.confirm("Are you sure you want to delete this entry?")) return;
        try {
          await deleteInventoryEntry(id);
          await fetchAll();
        } catch (e) {
          console.error(e);
        }
      }

      async function onDeleteDisposed(id: string) {
        if (!window.confirm("Are you sure you want to delete this disposed entry?")) return;
        try {
          await deleteInventoryEntry(id);
          toast.success("Disposed entry deleted successfully");
          // Refetch all data after deletion to update closing stock
          await fetchAll();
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
          await deleteInventoryByBatch(8, batch);
          // Refresh lists and closing stock
          const [inward, used, disposed, recovery, closing] = await Promise.all([
            getInwardEntries(8),
            getUsedEntries(8),
            getDisposedEntries("8"),
            getRecoveryEntries(8),
            getClosingStock(8)
          ]);
          setInwardData(inward || []);
          setUsedData(used || []);
          setDisposedData(disposed || []);
          setRecoveryData(recovery || []);
          if (Array.isArray(closing)) {
            setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
          } else {
            setClosingStockData(computeClosing(inward || [], used || [], disposed || [], recovery || []));
          }
        } catch (e) {
          console.error(e);
        }
      }

      const cols1 = closingStockCols(onDeleteClosing);
      const cols2 = inwardARCols(onEditInward, onDelete);
      const cols3 = usedCols(onEditUsed, onDelete);
      const cols4 = recoveryCols(onEditRecovery, onDelete);
      
    return(
         <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-purple-600 tracking-wide uppercase">Inventory & Stock</p>
              <h1 className="text-3xl font-bold text-gray-900 mt-1">Packed Goods</h1>
              <p className="text-gray-600 mt-1">Manage your packed goods inventory and stock levels</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <Tabs value={tab} onValueChange={setTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-8 bg-gray-100 p-1 rounded-xl">
                <TabsTrigger 
                  value="closing_stock" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="inward_ar" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="used" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                  <span>Used</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="disposed" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Disposed</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="recovery" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-purple-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span>Recovery</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="closing_stock" className="mt-0">
                <ClosingStockTable columns={cols1} data={closingStockData ?? []} onAddItem={() => navigate("closing-stock/add")} />
              </TabsContent>

              <TabsContent value="inward_ar" className="mt-0">
                <InwardARTable
                  columns={cols2}
                  data={inwardData ?? []}
                  isLoading={loading}
                  onAddItem={() => navigate("inward-ar/add")}
                />
              </TabsContent>

              <TabsContent value="used" className="mt-0">
                <UsedTable
                  columns={cols3}
                  data={usedData ?? []}
                  onAddItem={() => navigate("used/add")}
                />
              </TabsContent>

              <TabsContent value="disposed" className="mt-0">
                <DisposedTable columns={disposedCols(onEditDisposed, onDeleteDisposed)} data={disposedData ?? []} onAddItem={() => navigate("disposed/add")}/>
              </TabsContent>
            
              <TabsContent value="recovery" className="mt-0">
                <RecoveryTable columns={cols4} data={recoveryData ?? []} onAddItem={() => navigate("recovery/add")}/>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
    )
}