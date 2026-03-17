import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { createSCOrderItem, getItems } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  Search, 
  Package, 
  Hash, 
  DollarSign,
  Percent,
  Loader2,
  CirclePlus,
  CheckCircle2
} from "lucide-react";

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
  const { id: closedOrderId, itemType } = useParams<{ id: string; itemType: string }>();
  const navigate = useNavigate();
  const [items, setItems] = useState<ItemMasterItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<ItemMasterItem[]>([]);
  const [search, setSearch] = useState("");
  const [selectedItem, setSelectedItem] = useState<ItemMasterItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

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

  const handleAddToClosedOrder = async () => {
    if (!selectedItem || !closedOrderId) return;

    try {
      setAdding(true);
      const itemData = {
        sales_order_id: parseInt(closedOrderId),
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
      toast.success("Item added successfully to closed order");
      navigate(`/crm/closed-order/information/${closedOrderId}`);
    } catch (err: any) {
      console.error("Error adding item:", err);
      toast.error(err?.response?.data?.message || "Failed to add item");
    } finally {
      setAdding(false);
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(`/crm/closed-order/information/${closedOrderId}`)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Items...</h1>
              </div>
            </div>
          </div>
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
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/crm/closed-order/information/${closedOrderId}`)}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Add Item from {getItemTypeName(itemType!)}</h1>
              <p className="text-gray-600 mt-1">Select an item to add to the closed order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 space-y-6">
        {/* Search Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Search className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Search Items</h3>
                <p className="text-sm text-gray-600">Find items by name, HSN code, or batch number</p>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by name, item name, or HSN code..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-12 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Items List Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Available Items</h3>
                  <p className="text-sm text-gray-600">{filteredItems.length} items found</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="p-6">
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${
                      selectedItem?.id === item.id
                        ? "border-blue-500 bg-blue-50 shadow-md"
                        : "border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            selectedItem?.id === item.id ? "bg-blue-100" : "bg-gray-100"
                          }`}>
                            <Package className={`w-5 h-5 ${
                              selectedItem?.id === item.id ? "text-blue-600" : "text-gray-600"
                            }`} />
                          </div>
                          <h4 className="font-semibold text-gray-900">
                            {item.name || item.item_name || "Unnamed Item"}
                          </h4>
                        </div>
                        <div className="ml-13 space-y-1">
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <Hash className="w-4 h-4 text-orange-600" />
                            <span>HSN: {item.hsn_code || "N/A"}</span>
                            <span className="text-gray-400">|</span>
                            <span>Batch: {item.batch_no || "N/A"}</span>
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span>MRP: ₹{item.mrp || item.price || 0}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <DollarSign className="w-4 h-4 text-purple-600" />
                              <span>Rate: ₹{item.purchase_rate || item.price || 0}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <div className="flex items-center space-x-1 text-sm text-gray-600 bg-orange-100 px-3 py-1 rounded-lg">
                          <Percent className="w-4 h-4 text-orange-600" />
                          <span className="font-medium">GST: {item.gst || 0}%</span>
                        </div>
                        {selectedItem?.id === item.id && (
                          <div className="flex items-center space-x-1 text-blue-600 text-sm font-medium">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Selected</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="font-medium text-gray-900">
                    {search.trim() === "" ? "No items available in this category" : "No items match your search"}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Try adjusting your search criteria</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Selected Item Section */}
        {selectedItem && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Selected Item Details</h3>
                  <p className="text-sm text-gray-600">Review and set quantity before adding</p>
                </div>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <Label className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                    <Package className="w-4 h-4 text-blue-600" />
                    <span>Product Name</span>
                  </Label>
                  <p className="text-gray-900 font-medium">
                    {selectedItem.name || selectedItem.item_name || "Unnamed Item"}
                  </p>
                </div>
                <div>
                  <Label className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                    <Hash className="w-4 h-4 text-orange-600" />
                    <span>HSN Code</span>
                  </Label>
                  <p className="text-gray-700 font-mono">{selectedItem.hsn_code || "N/A"}</p>
                </div>
                <div>
                  <Label className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span>MRP</span>
                  </Label>
                  <p className="text-gray-900 font-medium">₹{selectedItem.mrp || selectedItem.price || 0}</p>
                </div>
                <div>
                  <Label className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                    <DollarSign className="w-4 h-4 text-purple-600" />
                    <span>Rate</span>
                  </Label>
                  <p className="text-gray-900 font-medium">₹{selectedItem.purchase_rate || selectedItem.price || 0}</p>
                </div>
              </div>

              <div className="flex items-end gap-4 pt-4 border-t border-gray-200">
                <div className="flex-1 max-w-xs">
                  <Label htmlFor="quantity" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                    <Hash className="w-4 h-4 text-indigo-600" />
                    <span>Quantity</span>
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
                <Button 
                  onClick={handleAddToClosedOrder}
                  disabled={adding}
                  className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                >
                  {adding ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <CirclePlus className="w-4 h-4" />
                      <span>Add to Closed Order</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}