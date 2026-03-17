import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getSCOrderItemById, updateSCOrderItem } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  ArrowLeft, 
  Package, 
  Hash, 
  DollarSign,
  Percent,
  Loader2,
  Save,
  Edit3
} from "lucide-react";

export default function EditClosedOrderItem() {
  const { id: closedOrderId, itemId } = useParams<{ id: string; itemId: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (itemId) {
      fetchItem();
    }
  }, [itemId]);

  const fetchItem = async () => {
    try {
      setLoading(true);
      const itemData = await getSCOrderItemById(itemId!);
      setItem(itemData);
    } catch (error) {
      console.error("Error fetching item:", error);
      toast.error("Failed to fetch item data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    try {
      setSaving(true);
      await updateSCOrderItem(itemId!, item);
      toast.success("Item updated successfully");
      navigate(`/crm/closed-order/information/${closedOrderId}`);
    } catch (error: any) {
      console.error("Error updating item:", error);
      toast.error(error?.response?.data?.message || "Failed to update item");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setItem((prev: any) => ({
      ...prev,
      [field]: value,
    }));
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
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Item...</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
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
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-semibold text-gray-900">Item Not Found</h1>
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
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <Edit3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Item</h1>
              <p className="text-gray-600 mt-1">Update item details for closed order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-5xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Form Header */}
              <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border-b border-cyan-200 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                    <Package className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Item Information</h3>
                    <p className="text-sm text-gray-600">Update the details for this item</p>
                  </div>
                </div>
              </div>

              {/* Form Content */}
              <div className="p-6 space-y-8">
                {/* Basic Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 pb-2 border-b border-gray-200">
                    <Package className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold text-gray-900">Basic Information</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="hsn_code" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Hash className="w-4 h-4 text-orange-600" />
                        <span>HSN Code</span>
                      </Label>
                      <Input
                        id="hsn_code"
                        value={item.hsn_code || ""}
                        onChange={(e) => handleInputChange("hsn_code", e.target.value)}
                        placeholder="Enter HSN code"
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 font-mono"
                      />
                    </div>

                    <div>
                      <Label htmlFor="product_name" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        <span>Product Name</span>
                      </Label>
                      <Input
                        id="product_name"
                        value={item.product_name || ""}
                        onChange={(e) => handleInputChange("product_name", e.target.value)}
                        placeholder="Enter product name"
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <Label htmlFor="batch_no" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Hash className="w-4 h-4 text-purple-600" />
                        <span>Batch Number</span>
                      </Label>
                      <Input
                        id="batch_no"
                        value={item.batch_no || ""}
                        onChange={(e) => handleInputChange("batch_no", e.target.value)}
                        placeholder="Enter batch number"
                        className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 font-mono"
                      />
                    </div>

                    <div>
                      <Label htmlFor="quantity" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Hash className="w-4 h-4 text-green-600" />
                        <span>Quantity</span>
                      </Label>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        value={item.quantity || 1}
                        onChange={(e) => handleInputChange("quantity", parseInt(e.target.value) || 1)}
                        placeholder="Enter quantity"
                        className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Pricing Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 pb-2 border-b border-gray-200">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold text-gray-900">Pricing Information</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="mrp" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        <span>MRP</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                        <Input
                          id="mrp"
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.mrp || 0}
                          onChange={(e) => handleInputChange("mrp", parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="pl-8 border-gray-300 focus:border-green-500 focus:ring-green-500"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="rate" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <DollarSign className="w-4 h-4 text-purple-600" />
                        <span>Rate</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                        <Input
                          id="rate"
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.rate || 0}
                          onChange={(e) => handleInputChange("rate", parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="pl-8 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tax Information */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 pb-2 border-b border-gray-200">
                    <Percent className="w-5 h-5 text-orange-600" />
                    <h4 className="font-semibold text-gray-900">Tax Information</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="sgst" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Percent className="w-4 h-4 text-red-600" />
                        <span>SGST (%)</span>
                      </Label>
                      <Input
                        id="sgst"
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.sgst || 0}
                        onChange={(e) => handleInputChange("sgst", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                      />
                    </div>

                    <div>
                      <Label htmlFor="cgst" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Percent className="w-4 h-4 text-orange-600" />
                        <span>CGST (%)</span>
                      </Label>
                      <Input
                        id="cgst"
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.cgst || 0}
                        onChange={(e) => handleInputChange("cgst", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                      />
                    </div>

                    <div>
                      <Label htmlFor="igst" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <Percent className="w-4 h-4 text-indigo-600" />
                        <span>IGST (%)</span>
                      </Label>
                      <Input
                        id="igst"
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.igst || 0}
                        onChange={(e) => handleInputChange("igst", parseFloat(e.target.value) || 0)}
                        placeholder="0.00"
                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <Label htmlFor="total_gst_amount" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <DollarSign className="w-4 h-4 text-teal-600" />
                        <span>Total GST Amount</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                        <Input
                          id="total_gst_amount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.total_gst_amount || 0}
                          onChange={(e) => handleInputChange("total_gst_amount", parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="pl-8 border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="amount" className="flex items-center space-x-2 text-gray-700 font-medium mb-2">
                        <DollarSign className="w-4 h-4 text-blue-600" />
                        <span>Total Amount</span>
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                        <Input
                          id="amount"
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.amount || 0}
                          onChange={(e) => handleInputChange("amount", parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="pl-8 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 px-6 py-4 border-t border-gray-200 bg-gray-50">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(`/crm/closed-order/information/${closedOrderId}`)}
                  className="border-gray-300 text-gray-700 hover:bg-gray-100"
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-700 hover:to-blue-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Update Item</span>
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}