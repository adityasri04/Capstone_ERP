import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable";
import { disposedCols } from "./disposedCols";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getInwardEntries, getUsedEntries, deleteInventoryByBatch, getDisposedEntries, getClosingStock } from "@/lib/api";
import { toast } from "sonner";

export default function FinishedGoodsMain() {
  const [inwardData, setInwardData] = useState<InventoryStockRawMaterial[]>([]);
  const [usedData, setUsedData] = useState<InventoryStockRawMaterial[]>([]);
  const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
  const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);
  const [loading] = useState<boolean>(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Move fetch functions outside useEffect so they can be accessed by refresh buttons
  async function fetchInward() {
    try {
      const res = await getInwardEntries(5); // item_type_id = 5 for Finished Goods
      setInwardData(res ?? []);
    } catch (e) {
      setInwardData([]);
    }
  }

  async function fetchUsed() {
    try {
      const res = await getUsedEntries(5); // item_type_id = 5 for Finished Goods
      setUsedData(res ?? []);
    } catch (e) {
      setUsedData([]);
    }
  }

  async function fetchDisposed() {
    try {
      const res = await getDisposedEntries("5"); // item_type_id = 5 for Finished Goods
      setDisposedData(res ?? []);
    } catch (e) {
      setDisposedData([]);
    }
  }

  useEffect(() => {
    fetchInward();
    fetchUsed();
    fetchDisposed();
    // Prefer backend closing stock (Inward - Used - Disposed; Recovery considered only where data exists)
    getClosingStock(5)
      .then((closing) => {
        if (Array.isArray(closing)) {
          setClosingStockData(
            closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r }))
          );
          return;
        }
        // Fallback to client computation including disposed subtraction
        return Promise.all([getInwardEntries(5), getUsedEntries(5), getDisposedEntries("5")])
          .then(([inward, used, disposed]) => {
            const map = new Map<string, any>();
            const add = (name: any, batch: any, qty: number) => {
              const key = String(batch ?? "");
              if (!key) return;
              const entry = map.get(key) || { id: key, Name: name || "", "Batch No.": key, Quantity: 0 };
              entry.Quantity = (entry.Quantity || 0) + (Number(qty) || 0);
              map.set(key, entry);
            };
            (inward || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, r.Qty || r.Quantity || r.gross_amount || 0));
            (used || []).forEach((r: any) => add(r.Name || r.name, r["Batch No."] || r.self_batch_no, -(r["Qty Used"] || r.gross_amount || r.quantity || 0)));
            (disposed || []).forEach((r: any) => add(r.item_name || r.Name || r.name, r.self_batch_no || r["Batch No."] || r.batch_no, -(r.quantity || r.gross_amount || 0)));
            setClosingStockData(Array.from(map.values()));
          });
      })
      .catch(() => setClosingStockData([]));

    // Auto-refresh if navigated with refreshInward flag
    if (location.state?.refreshInward) {
      fetchInward();
      // Clear the state so it doesn't refetch on every render
      window.history.replaceState({}, document.title);
    }

    // Auto-refresh if navigated with refreshUsed flag
    if (location.state?.refreshUsed) {
      fetchUsed();
      // Clear the state so it doesn't refetch on every render
      window.history.replaceState({}, document.title);
    }

    // Auto-refresh if navigated with refreshDisposed flag
    if (location.state?.refreshDisposed) {
      // Refetch everything so closing stock reflects disposed updates
      fetchInward();
      fetchUsed();
      fetchDisposed();
      getClosingStock(5)
        .then((closing) => {
          if (Array.isArray(closing)) {
            setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
          }
        })
        .catch(() => { });
      // Clear the state so it doesn't refetch on every render
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Handle refresh from custom events (edit forms)
  useEffect(() => {
    const handleInventoryUpdate = (event: CustomEvent) => {
      const { itemTypeId, action, entryId } = event.detail;
      if (itemTypeId === 5) { // Finished Goods item type
        console.log(`Inventory update event received: ${action} for entry ${entryId}`);
        fetchInward();
        fetchUsed();
        fetchDisposed();
        getClosingStock(5)
          .then((closing) => {
            if (Array.isArray(closing)) {
              setClosingStockData(closing.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
            }
          })
          .catch(() => { });
        toast.success("Inventory data refreshed");
      }
    };

    window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);

    return () => {
      window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
    };
  }, []);



  function onEditUsed(id: string) {
    navigate("/inventory-stock/finished-goods/used/edit/" + id);
  }

  function onEditInward(id: string) {
    navigate("/inventory-stock/finished-goods/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/finished-goods/disposed/edit/" + id);
  }


  async function onDelete(id: string) {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    const { deleteInventoryEntry } = await import("@/lib/api");
    try {
      await deleteInventoryEntry(id);
      // Refetch data after deletion
      const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
        getInwardEntries(5),
        getUsedEntries(5),
        getDisposedEntries("5"),
        getClosingStock(5)
      ]);
      setInwardData(inwardRes ?? []);
      setUsedData(usedRes ?? []);
      setDisposedData(disposedRes ?? []);
      if (Array.isArray(closingRes)) {
        setClosingStockData(closingRes.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      }
    } catch (e) {
      console.error(e);
    }
  }

  async function onDeleteDisposed(id: string) {
    if (!window.confirm("Are you sure you want to delete this disposed entry?")) return;
    const { deleteInventoryEntry } = await import("@/lib/api");
    try {
      await deleteInventoryEntry(id);
      toast.success("Disposed entry deleted successfully");
      // Refetch all data after deletion to update closing stock
      const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
        getInwardEntries(5),
        getUsedEntries(5),
        getDisposedEntries("5"),
        getClosingStock(5)
      ]);
      setInwardData(inwardRes ?? []);
      setUsedData(usedRes ?? []);
      setDisposedData(disposedRes ?? []);
      if (Array.isArray(closingRes)) {
        setClosingStockData(closingRes.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      }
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
      await deleteInventoryByBatch(5, batch);
      const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
        getInwardEntries(5),
        getUsedEntries(5),
        getDisposedEntries("5"),
        getClosingStock(5)
      ]);
      setInwardData(inwardRes ?? []);
      setUsedData(usedRes ?? []);
      setDisposedData(disposedRes ?? []);
      if (Array.isArray(closingRes)) {
        setClosingStockData(closingRes.map((r: any) => ({ id: String(r["Batch No."] || r.self_batch_no || r.id || ""), ...r })));
      }
    } catch (e) {
      console.error(e);
    }
  }

  // Row click handlers for navigation to info pages




  function onDeleteInwardAR(_id: string): void {
    throw new Error("Function not implemented.");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-green-600 tracking-wide uppercase">Inventory & Stock</p>
              <h1 className="text-3xl font-bold text-gray-900">Finished Goods Inventory</h1>
              <p className="text-gray-600 mt-1">Track and manage finished goods stock levels and movements</p>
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
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger
                  value="inward_ar"
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger
                  value="used"
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H3" />
                  </svg>
                  <span>Used</span>
                </TabsTrigger>
                <TabsTrigger
                  value="disposed"
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Disposed</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="closing_stock" className="mt-0">
                <ClosingStockTable
                  columns={closingStockCols(onDeleteClosing)}
                  data={closingStockData ?? []}
                  onAddItem={() => navigate("closing-stock/add")}
                />
              </TabsContent>

              <TabsContent value="inward_ar" className="mt-0">
                <InwardARTable
                  columns={inwardARCols(onEditInward, onDeleteInwardAR)}
                  data={inwardData ?? []}
                  isLoading={loading}
                  onAddItem={() => navigate("inward-ar/add")}
                />
              </TabsContent>

              <TabsContent value="used" className="mt-0">
                <UsedTable
                  columns={usedCols(onEditUsed, onDelete)}
                  data={usedData ?? []}
                  onAddItem={() => navigate("used/add")}
                />
              </TabsContent>

              <TabsContent value="disposed" className="mt-0">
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
  )
}