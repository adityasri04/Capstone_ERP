import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getSCOrderItemById, updateSCOrderItem } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Save, X } from "lucide-react";

export default function EditSalesOrderItem() {
  const { id: salesOrderId, itemId } = useParams<{ id: string; itemId: string }>();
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
      navigate(`/crm/sales-order/information/${salesOrderId}`);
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading item details...</p>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Item not found</p>
          <Button
            onClick={() => navigate(`/crm/sales-order/information/${salesOrderId}`)}
            className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
          >
            Back to Sales Order
          </Button>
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
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Sales Order Item</h1>
              <p className="text-gray-600 mt-1">Update item details for this sales order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Item Information</h2>
                <p className="text-gray-600 text-sm">Update product and pricing details</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8">
            <div className="space-y-8">
              {/* Product Information Section */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2 pb-3 border-b border-gray-200">
                  <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                    <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Product Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="hsn_code" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                      HSN Code
                    </Label>
                    <Input
                      id="hsn_code"
                      value={item.hsn_code || ""}
                      onChange={(e) => handleInputChange("hsn_code", e.target.value)}
                      placeholder="Enter HSN code"
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="product_name" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      Product Name
                    </Label>
                    <Input
                      id="product_name"
                      value={item.product_name || ""}
                      onChange={(e) => handleInputChange("product_name", e.target.value)}
                      placeholder="Enter product name"
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="batch_no" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      Batch Number
                    </Label>
                    <Input
                      id="batch_no"
                      value={item.batch_no || ""}
                      onChange={(e) => handleInputChange("batch_no", e.target.value)}
                      placeholder="Enter batch number"
                      className="font-mono border-gray-300 focus:border-orange-500 focus:ring-orange-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                      </svg>
                      Quantity
                    </Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={item.quantity || 1}
                      onChange={(e) => handleInputChange("quantity", parseInt(e.target.value) || 1)}
                      placeholder="Enter quantity"
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500 shadow-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing Section */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2 pb-3 border-b border-gray-200">
                  <div className="w-6 h-6 bg-green-100 rounded flex items-center justify-center">
                    <svg className="w-3 h-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Pricing Details</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="mrp" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      MRP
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
                        className="pl-8 border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 shadow-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="rate" className="text-sm font-semibold text-gray-700 flex items-center">
                      <svg className="w-4 h-4 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Rate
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
                        className="pl-8 border-gray-300 focus:border-teal-500 focus:ring-teal-500 shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Tax Information Section */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2 pb-3 border-b border-gray-200">
                  <div className="w-6 h-6 bg-yellow-100 rounded flex items-center justify-center">
                    <svg className="w-3 h-3 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Tax Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="sgst" className="text-sm font-semibold text-gray-700 flex items-center">
                      <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                      SGST (%)
                    </Label>
                    <Input
                      id="sgst"
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.sgst || 0}
                      onChange={(e) => handleInputChange("sgst", parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cgst" className="text-sm font-semibold text-gray-700 flex items-center">
                      <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                      CGST (%)
                    </Label>
                    <Input
                      id="cgst"
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.cgst || 0}
                      onChange={(e) => handleInputChange("cgst", parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="igst" className="text-sm font-semibold text-gray-700 flex items-center">
                      <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                      IGST (%)
                    </Label>
                    <Input
                      id="igst"
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.igst || 0}
                      onChange={(e) => handleInputChange("igst", parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="border-gray-300 focus:border-red-500 focus:ring-red-500 shadow-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="total_gst_amount" className="text-sm font-semibold text-gray-700 flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Total GST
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
                        className="pl-8 bg-blue-50 border-blue-200 focus:border-blue-500 focus:ring-blue-500 shadow-sm font-semibold text-blue-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Amount Section */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border-2 border-green-200">
                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-sm font-semibold text-green-700 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Total Amount (Including GST)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-700 font-bold text-lg">₹</span>
                    <Input
                      id="amount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.amount || 0}
                      onChange={(e) => handleInputChange("amount", parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="pl-10 text-xl font-bold bg-white border-green-300 focus:border-green-500 focus:ring-green-500 shadow-md text-green-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-8 mt-8 border-t border-gray-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(`/crm/sales-order/information/${salesOrderId}`)}
                disabled={saving}
                className="gap-2 border-gray-300 hover:bg-gray-50"
              >
                <X size={16} />
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl px-8"
              >
                {saving ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}