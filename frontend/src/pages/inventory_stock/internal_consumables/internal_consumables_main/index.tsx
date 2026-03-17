import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable";
import { disposedCols } from "./disposedCols";
import { useEffect } from "react";
import { getUsedEntries, getInwardEntries, deleteInventoryEntry, deleteInventoryByBatch, getDisposedEntries, getClosingStock } from "@/lib/api";
import { toast } from "sonner";

export default function InternalConsumablesMain() {
    const [inwardData, setInwardData] = useState<InventoryStockRawMaterial[]>([]);
    const [usedData, setUsedData] = useState<InventoryStockRawMaterial[]>([]);
    const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
    const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);
    
    const navigate = useNavigate();
    const location = useLocation();
    
      function onEditUsed(id: string) {
        navigate("/inventory-stock/internal-consumables/used/edit/" + id);
      }
    
        function onEditInward(id: string) {
    navigate("/inventory-stock/internal-consumables/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/internal-consumables/disposed/edit/" + id);
  }
    
    
      async function onDelete(id: string) {
        if (!window.confirm("Are you sure you want to delete this entry?")) return;
        try {
          await deleteInventoryEntry(id);
          // Refetch all data after deletion to update closing stock
          await fetchAllData();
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
          await fetchAllData();
        } catch (e) {
          console.error(e);
          toast.error("Failed to delete disposed entry");
        }
      }

    async function fetchInwardData() {
      try {
        const res = await getInwardEntries(3); // item_type_id = 3 for Internal Consumables
        setInwardData(res || []);
      } catch (error) {
        setInwardData([]);
        console.error(error);
      }
    }
    
    async function fetchUsedData() {
      try {
        const res = await getUsedEntries(3); // item_type_id = 3 for Internal Consumables
        setUsedData(res || []);
      } catch (error) {
        setUsedData([]);
        console.error(error);
      }
    }

    async function fetchAllData() {
      try {
        const [inward, used, closing, disposed] = await Promise.all([
          getInwardEntries(3),
          getUsedEntries(3),
          getClosingStock(3),
          getDisposedEntries("3")
        ]);
        setInwardData(inward ?? []);
        setUsedData(used ?? []);
        setDisposedData(disposed ?? []);
        if (Array.isArray(closing)) {
          setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
        }
      } catch (error) {
        console.error("Error fetching all data:", error);
        setInwardData([]);
        setUsedData([]);
        setDisposedData([]);
        setClosingStockData([]);
      }
    }

    async function onDeleteClosing(_id: string, batchNo?: string) {
      const batch = batchNo || _id;
      if (!batch) return;
      if (!window.confirm(`Delete all entries for batch ${batch}?`)) return;
      try {
        await deleteInventoryByBatch(3, batch);
        await fetchInwardData();
        await fetchUsedData();
        // prefer backend-calculated closing; fallback to client aggregation including disposed
        const closingList = await getClosingStock(3);
        if (Array.isArray(closingList)) {
          setClosingStockData(closingList.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
        } else {
          const [inward, used, disposed] = await Promise.all([getInwardEntries(3), getUsedEntries(3), getDisposedEntries("3")]);
          const map = new Map<string, any>();
          const add = (name: any, b: any, qty: number) => {
            const key = String(b ?? "");
            if (!key) return;
            const entry = map.get(key) || { id: key, Name: name || "", "Batch No.": key, Quantity: 0 };
            entry.Quantity = (entry.Quantity || 0) + (Number(qty) || 0);
            map.set(key, entry);
          };
          (inward || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Qty || r.Quantity || r.gross_amount || 0));
          (used || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r["Qty Used"] || r.gross_amount || r.quantity || 0)));
          (disposed || []).forEach((r: any) => add(r.item_name || r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r.quantity || r.Quantity || r.gross_amount || 0)));
          setClosingStockData(Array.from(map.values()));
        }
      } catch (e) {
        console.error(e);
      }
    }

    
    useEffect(() => {
      Promise.all([getInwardEntries(3), getUsedEntries(3), getClosingStock(3), getDisposedEntries("3")])
        .then(([inward, used, closing, disposed]) => {
          const [inwardList, usedList, closingList, disposedList] = [inward, used, closing, disposed] as any;
          setInwardData(inwardList || []);
          setUsedData(usedList || []);
          setDisposedData(disposedList || []);
          if (Array.isArray(closingList)) {
            setClosingStockData(closingList.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
          } else {
            const map = new Map<string, any>();
            const add = (name: any, batch: any, qty: number) => {
              const key = String(batch ?? "");
              if (!key) return;
              const entry = map.get(key) || { id: key, Name: name || "", "Batch No.": key, Quantity: 0 };
              entry.Quantity = (entry.Quantity || 0) + (Number(qty) || 0);
              map.set(key, entry);
            };
            (inwardList || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Qty || r.Quantity || r.gross_amount || 0));
            (usedList || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r["Qty Used"] || r.gross_amount || r.quantity || 0)));
            (disposedList || []).forEach((r: any) => add(r.item_name || r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r.quantity || r.Quantity || r.gross_amount || 0)));
            setClosingStockData(Array.from(map.values()));
          }
        })
        .catch(() => {
          setInwardData([]);
          setUsedData([]);
          setDisposedData([]);
          setClosingStockData([]);
        });

      // Handle refresh from navigation state
      if (location.state?.refreshInward || location.state?.refreshUsed || location.state?.refreshDisposed) {
        // Refetch everything so closing stock reflects all updates
        Promise.all([getInwardEntries(3), getUsedEntries(3), getClosingStock(3), getDisposedEntries("3")])
          .then(([inward, used, closing, disposed]) => {
            setInwardData((inward as any) || []);
            setUsedData((used as any) || []);
            setDisposedData((disposed as any) || []);
            if (Array.isArray(closing)) {
              setClosingStockData((closing as any).map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
            }
          })
          .catch(() => {});
        // Clear the state to prevent infinite refresh
        navigate(location.pathname, { replace: true, state: {} });
      }
    }, [location.state, navigate, location.pathname]);

    // Handle refresh from custom events (edit forms)
    useEffect(() => {
      const handleInventoryUpdate = (event: CustomEvent) => {
        const { itemTypeId, action, entryId } = event.detail;
        if (itemTypeId === 3) { // Internal Consumables item type
          console.log(`Inventory update event received: ${action} for entry ${entryId}`);
          Promise.all([getInwardEntries(3), getUsedEntries(3), getClosingStock(3), getDisposedEntries("3")])
            .then(([inward, used, closing, disposed]) => {
              setInwardData((inward as any) || []);
              setUsedData((used as any) || []);
              setDisposedData((disposed as any) || []);
              if (Array.isArray(closing)) {
                setClosingStockData((closing as any).map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
              }
            })
            .catch(() => {});
          toast.success("Inventory data refreshed");
        }
      };

      window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      
      return () => {
        window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      };
    }, []);


    
      const cols1 = closingStockCols(onDeleteClosing);
      const cols2 = inwardARCols(onEditInward, onDelete);
      const cols3 = usedCols(onEditUsed, onDelete);
      
    return(
         <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-amber-600 tracking-wide uppercase">Inventory & Stock</p>
              <h1 className="text-3xl font-bold text-gray-900 mt-1">Internal Consumables</h1>
              <p className="text-gray-600 mt-1">Manage your internal consumables inventory and stock levels</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <Tabs defaultValue="closing_stock" className="w-full">
              <TabsList className="grid w-full grid-cols-4 mb-8 bg-gray-100 p-1 rounded-xl">
                <TabsTrigger 
                  value="closing_stock" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-amber-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="inward_ar" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-amber-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="used" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-amber-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                  <span>Used</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="disposed" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-amber-600 data-[state=active]:text-white data-[state=active]:shadow-md"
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
                <DisposedTable columns={disposedCols(onEditDisposed, onDeleteDisposed)} data={disposedData ?? []} onAddItem={() => navigate("disposed/add")} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
    )
}