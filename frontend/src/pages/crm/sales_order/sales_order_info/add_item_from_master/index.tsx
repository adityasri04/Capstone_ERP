import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { createSCOrderItem, getItems } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Search, Package, Plus } from "lucide-react";

interface ItemMasterItem {
  id: number;
  name?: string;
  item_name?: string;
  hsn_code?: string;
  batch_no?: string;
  mrp?: number;
  price?: number;
  purchase_rate?: number;
  gst?: number;
}

export default function AddItemFromMaster() {
  const { id: salesOrderId, itemType } = useParams<{ id: string; itemType: string }>();
  const navigate = useNavigate();
  const [items, setItems] = useState<ItemMasterItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ItemMasterItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<ItemMasterItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, [itemType]);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredItems(items);
    } else {
      const filtered = items.filter(
        (item) =>
          (item.name?.toLowerCase().includes(search.toLowerCase()) ||
            item.item_name?.toLowerCase().includes(search.toLowerCase()) ||
            item.hsn_code?.toLowerCase().includes(search.toLowerCase()))
      );
      setFilteredItems(filtered);
    }
  }, [search, items]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const { getInventoryItems } = await import("@/lib/api");
      const itemsData = await getInventoryItems({ 
        item_type_id: parseInt(itemType!), 
        inventory_type_id: 4 
      });
      setItems(itemsData || []);
      setFilteredItems(itemsData || []);
    } catch (error) {
      console.error("Error fetching inventory items:", error);
      try {
        const itemsData = await getItems({ item_type: parseInt(itemType!) });
        setItems(itemsData || []);
        setFilteredItems(itemsData || []);
      } catch (fallbackError) {
        console.error("Error fetching item master data (fallback):", fallbackError);
        toast.error("Failed to fetch items");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddToSalesOrder = async () => {
    if (!selectedItem || !salesOrderId) return;

    try {
      const itemData = {
        sales_order_id: parseInt(salesOrderId),
        hsn_code: selectedItem.hsn_code || "",
        product_name: selectedItem.name || selectedItem.item_name || "",
        batch_no: selectedItem.batch_no || "",
        quantity: quantity,
        mrp: selectedItem.mrp || selectedItem.price || 0,
        rate: selectedItem.purchase_rate || selectedItem.price || 0,
        sgst: (selectedItem.gst || 0) / 2,
        cgst: (selectedItem.gst || 0) / 2,
        igst: 0,
        total_gst_amount: selectedItem.gst || 0,
        amount: ((selectedItem.purchase_rate || selectedItem.price || 0) * quantity) + ((selectedItem.gst || 0) * quantity / 100),
      };

      await createSCOrderItem(itemData);
      toast.success("Item added successfully to sales order");
      navigate(`/crm/sales-order/information/${salesOrderId}`);
    } catch (err: any) {
      console.error("Error adding item:", err);
      toast.error(err?.response?.data?.message || "Failed to add item");
    }
  };

  const getItemTypeName = (type: string) => {
    const typeMap: { [key: string]: string } = {
      "1": "Raw Material",
      "2": "Standard Goods",
      "3": "Internal Consumables",
      "4": "Sub Assembly Goods",
      "5": "Finished Goods",
      "6": "Semi Furnished Goods",
      "7": "Packing Material",
      "8": "Packed Goods",
    };
    return typeMap[type] || "Unknown Type";
  };

  const getItemTypeIcon = (type: string) => {
    const iconMap: { [key: string]: string } = {
      "1": "🏗️",
      "2": "⭐",
      "3": "🔧",
      "4": "🔩",
      "5": "✅",
      "6": "🏭",
      "7": "📦",
      "8": "🎁",
    };
    return iconMap[type] || "📦";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button 
                onClick={() => navigate(`/crm/sales-order/information/${salesOrderId}`)} 
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all duration-200"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-2xl">{getItemTypeIcon(itemType!)}</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Add {getItemTypeName(itemType!)}
                </h1>
                <p className="text-gray-600 mt-1">Select an item from inventory to add to sales order</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items List */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Available Items</h2>
                  <p className="text-gray-600 text-sm">Click on an item to select</p>
                </div>
              </div>
            </div>

            <div className="p-8">
              {/* Search Bar */}
              <div className="mb-6">
                <Label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                  <Search className="w-4 h-4 mr-2 text-blue-600" />
                  Search Items
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by name, item name, or HSN code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                  />
                </div>
              </div>

              {/* Items Grid */}
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {filteredItems.length > 0 ? (
                  filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                        selectedItem?.id === item.id
                          ? "border-blue-500 bg-blue-50 shadow-lg scale-[1.02]"
                          : "border-gray-200 hover:border-gray-300 hover:shadow-md"
                      }`}
                      onClick={() => setSelectedItem(item)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            {selectedItem?.id === item.id && (
                              <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                            )}
                            <h4 className="font-semibold text-gray-900">
                              {item.name || item.item_name || "Unnamed Item"}
                            </h4>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">HSN:</span>
                              <span className="font-mono text-gray-900">{item.hsn_code || "N/A"}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">Batch:</span>
                              <span className="font-mono text-gray-900">{item.batch_no || "N/A"}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">MRP:</span>
                              <span className="font-semibold text-green-600">₹{item.mrp || item.price || 0}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span className="text-gray-500">Rate:</span>
                              <span className="font-semibold text-blue-600">₹{item.purchase_rate || item.price || 0}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-xs text-gray-500">GST</div>
                          <div className="text-sm font-semibold text-orange-600">{item.gst || 0}%</div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <Package className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 font-medium">
                      {search.trim() === "" ? "No items available in this category." : "No items match your search."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Selected Item Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden sticky top-6">
              <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Selected Item
                </h3>
              </div>

              <div className="p-6">
                {selectedItem ? (
                  <div className="space-y-6">
                    {/* Item Details */}
                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <Label className="text-xs font-medium text-gray-600">Product Name</Label>
                        <p className="text-sm font-semibold text-gray-900 mt-1">
                          {selectedItem.name || selectedItem.item_name || "Unnamed Item"}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <Label className="text-xs font-medium text-gray-600">HSN Code</Label>
                          <p className="text-sm font-mono font-semibold text-gray-900 mt-1">
                            {selectedItem.hsn_code || "N/A"}
                          </p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                          <Label className="text-xs font-medium text-gray-600">Batch No</Label>
                          <p className="text-sm font-mono font-semibold text-gray-900 mt-1">
                            {selectedItem.batch_no || "N/A"}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                          <Label className="text-xs font-medium text-green-700">MRP</Label>
                          <p className="text-lg font-bold text-green-900 mt-1">
                            ₹{selectedItem.mrp || selectedItem.price || 0}
                          </p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                          <Label className="text-xs font-medium text-blue-700">Rate</Label>
                          <p className="text-lg font-bold text-blue-900 mt-1">
                            ₹{selectedItem.purchase_rate || selectedItem.price || 0}
                          </p>
                        </div>
                      </div>

                      <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                        <Label className="text-xs font-medium text-orange-700">GST</Label>
                        <p className="text-lg font-bold text-orange-900 mt-1">
                          {selectedItem.gst || 0}%
                        </p>
                      </div>
                    </div>

                    {/* Quantity Input */}
                    <div className="pt-4 border-t border-gray-200">
                      <Label htmlFor="quantity" className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                        <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                        </svg>
                        Quantity
                      </Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                        className="w-full text-center text-lg font-semibold border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                      />
                    </div>

                    {/* Total Amount Preview */}
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border-2 border-green-200">
                      <Label className="text-xs font-medium text-green-700">Estimated Total</Label>
                      <p className="text-2xl font-bold text-green-900 mt-1">
                        ₹{(((selectedItem.purchase_rate || selectedItem.price || 0) * quantity) + 
                          ((selectedItem.gst || 0) * quantity / 100)).toFixed(2)}
                      </p>
                      <p className="text-xs text-green-600 mt-1">Including GST</p>
                    </div>

                    {/* Add Button */}
                    <Button 
                      onClick={handleAddToSalesOrder} 
                      className="w-full gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl py-6 text-lg"
                    >
                      <Plus className="w-5 h-5" />
                      Add to Sales Order
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                    </div>
                    <p className="text-gray-500 text-sm">Select an item from the list to continue</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}