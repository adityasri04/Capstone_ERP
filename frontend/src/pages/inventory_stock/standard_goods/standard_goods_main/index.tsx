import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ClosingStockTable } from "@/components/tables/closingStockTable";
import { closingStockCols } from "./closingStockCols";
import { inwardARCols } from "./inwardARCols";
import { usedCols } from "./usedCols";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { InwardARTable } from "@/components/tables/InwardARTable";
import { UsedTable } from "@/components/tables/usedTable";
import { DisposedTable } from "@/components/tables/disposedTable"
import { disposedCols } from "./disposedCols";
import { getUsedEntries, getInwardEntries, deleteInventoryEntry, deleteInventoryByBatch, getDisposedEntries, getClosingStock } from "@/lib/api";
import { toast } from "sonner";
export default function StandardGoodsMain() {
    const [inwardData, setInwardData] = useState<InventoryStockRawMaterial[]>([]);
    const [usedData, setUsedData] = useState<InventoryStockRawMaterial[]>([]);
    const [closingStockData, setClosingStockData] = useState<InventoryStockRawMaterial[]>([]);
    const [disposedData, setDisposedData] = useState<InventoryStockRawMaterial[]>([]);
    
      const navigate = useNavigate();
      const location = useLocation();
    
      function onEditUsed(id: string) {
        navigate("/inventory-stock/standard-goods/used/edit/" + id);
      }
    
        function onEditInward(id: string) {
    navigate("/inventory-stock/standard-goods/inward-ar/edit/" + id);
  }

  function onEditDisposed(id: string) {
    navigate("/inventory-stock/standard-goods/disposed/edit/" + id);
  }
    
    
      async function onDelete(id: string) {
        if (!window.confirm("Are you sure you want to delete this entry?")) return;
        try {
          await deleteInventoryEntry(id);
          // Refetch all data after deletion
          const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
            getInwardEntries(2),
            getUsedEntries(2),
            getDisposedEntries("2"),
            getClosingStock(2)
          ]);
          setInwardData(inwardRes ?? []);
          setUsedData(usedRes ?? []);
          setDisposedData(disposedRes ?? []);
          setClosingStockData(closingRes ?? []);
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
          const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
            getInwardEntries(2),
            getUsedEntries(2),
            getDisposedEntries("2"),
            getClosingStock(2)
          ]);
          setInwardData(inwardRes ?? []);
          setUsedData(usedRes ?? []);
          setDisposedData(disposedRes ?? []);
          setClosingStockData(closingRes ?? []);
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
          await deleteInventoryByBatch(2, batch);
          // Refetch all data after deletion
          const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
            getInwardEntries(2),
            getUsedEntries(2),
            getDisposedEntries("2"),
            getClosingStock(2)
          ]);
          setInwardData(inwardRes ?? []);
          setUsedData(usedRes ?? []);
          setDisposedData(disposedRes ?? []);
          setClosingStockData(closingRes ?? []);
        } catch (e) {
          console.error(e);
        }
      }
    
      const cols1 = closingStockCols(onDeleteClosing);
      const cols2 = inwardARCols(onEditInward, onDelete);
      const cols3 = usedCols(onEditUsed, onDelete);
      
    useEffect(() => {
      async function fetchInward() {
        try {
          const res = await getInwardEntries(2); // item_type_id = 2 for Standard Goods
          setInwardData(res ?? []);
        } catch (error) {
          setInwardData([]);
        }
      }
      
      async function fetchUsed() {
        try {
          const res = await getUsedEntries(2); // item_type_id = 2 for Standard Goods
          setUsedData(res ?? []);
        } catch (error) {
          setUsedData([]);
        }
      }

      async function fetchDisposed() {
        try {
          const res = await getDisposedEntries("2"); // item_type_id = 2 for Standard Goods
          setDisposedData(res ?? []);
        } catch (error) {
          setDisposedData([]);
        }
      }

      async function fetchClosingStock() {
        try {
          const res = await getClosingStock(2); // item_type_id = 2 for Standard Goods
          setClosingStockData(res ?? []);
        } catch (error) {
          setClosingStockData([]);
        }
      }
      
      fetchInward();
      fetchUsed();
      fetchDisposed();
      fetchClosingStock();
      
      // Handle refresh from navigation state
      if (location.state?.refreshInward || location.state?.refreshUsed || location.state?.refreshDisposed) {
        // Refetch everything so closing stock reflects all updates
        fetchInward();
        fetchUsed();
        fetchDisposed();
        fetchClosingStock();
        // Clear the state to prevent infinite refresh
        navigate(location.pathname, { replace: true, state: {} });
      }
    }, [location.state, navigate, location.pathname]);

    // Handle refresh from custom events (edit forms)
    useEffect(() => {
      const handleInventoryUpdate = (event: CustomEvent) => {
        const { itemTypeId, action, entryId } = event.detail;
        if (itemTypeId === 2) { // Standard Goods item type
          console.log(`Inventory update event received: ${action} for entry ${entryId}`);
          async function refreshData() {
            try {
              const [inwardRes, usedRes, disposedRes, closingRes] = await Promise.all([
                getInwardEntries(2),
                getUsedEntries(2),
                getDisposedEntries("2"),
                getClosingStock(2)
              ]);
              setInwardData(inwardRes ?? []);
              setUsedData(usedRes ?? []);
              setDisposedData(disposedRes ?? []);
              setClosingStockData(closingRes ?? []);
            } catch (error) {
              console.error("Error refreshing data:", error);
            }
          }
          refreshData();
          toast.success("Inventory data refreshed");
        }
      };

      window.addEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      
      return () => {
        window.removeEventListener('inventoryUpdated', handleInventoryUpdate as EventListener);
      };
    }, []);


      
    return(
         <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header Section */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-green-600 tracking-wide uppercase">Inventory & Stock</p>
              <h1 className="text-3xl font-bold text-gray-900 mt-1">Standard Goods</h1>
              <p className="text-gray-600 mt-1">Manage your standard goods inventory and stock levels</p>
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
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span>Closing Stock</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="inward_ar" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                  <span>Inward</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="used" 
                  className="flex items-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 data-[state=active]:bg-green-600 data-[state=active]:text-white data-[state=active]:shadow-md"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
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
                <DisposedTable columns={disposedCols(onEditDisposed, onDeleteDisposed)} data={disposedData ?? []} onAddItem={() => navigate("disposed/add")}/>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
    )
}