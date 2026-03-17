import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceItemById } from "@/lib/api";
import { toast } from "sonner";
import LabelItem from "@/components/labelItem";
import { ArrowLeft, Eye, Loader2, Package, DollarSign, Percent, Calculator, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InvoiceItemView() {
  const { id: itemId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (itemId) {
      fetchInvoiceItem();
    }
  }, [itemId]);

  const fetchInvoiceItem = async () => {
    try {
      setLoading(true);
      console.log("Fetching invoice item with ID:", itemId);
      const data = await getInvoiceItemById(itemId!);
      console.log("Invoice item data received:", data);
      setItem(data);
    } catch (error) {
      console.error("Error fetching invoice item:", error);
      toast.error("Failed to fetch invoice item details");
      navigate(-1);
    } finally {
      setLoading(false);
    }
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
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Invoice Item...</h1>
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
                onClick={() => navigate(-1)}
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
                <h1 className="text-2xl font-semibold text-gray-900">Invoice Item not found</h1>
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
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Invoice Item Details</h1>
                <p className="text-gray-600 mt-1">View complete information for item #{item.id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Item Information Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-b border-purple-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                  <p className="text-sm text-gray-600">Item identification and details</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LabelItem label="Item ID" icon={<Hash className="w-4 h-4 text-blue-600" />}>
                  <span className="font-mono bg-blue-50 text-gray-900 px-2 py-1 rounded">{item.id}</span>
                </LabelItem>
                <LabelItem label="Invoice ID" icon={<Hash className="w-4 h-4 text-purple-600" />}>
                  <span className="font-mono bg-purple-50 text-gray-900 px-2 py-1 rounded">{item.invoice_id}</span>
                </LabelItem>
                <LabelItem label="Item Name" icon={<Package className="w-4 h-4 text-gray-600" />}>
                  <span className="font-semibold text-gray-900">{item.item_name}</span>
                </LabelItem>
                <LabelItem label="HSN Code" icon={<svg className="w-4 h-4 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                </svg>}>
                  <span className="font-mono bg-orange-50 text-gray-900 px-2 py-1 rounded">{item.hsn_code}</span>
                </LabelItem>
                <LabelItem label="Quantity" icon={<svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>}>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-semibold">{item.quantity}</span>
                </LabelItem>
                <LabelItem label="Unit" icon={<svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>}>
                  <span className="text-gray-900">{item.unit || "N/A"}</span>
                </LabelItem>
              </div>
            </div>
          </div>

          {/* Pricing Information Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-blue-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Pricing Details</h3>
                  <p className="text-sm text-gray-600">Rate and amount information</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LabelItem label="Rate" icon={<DollarSign className="w-4 h-4 text-blue-600" />}>
                  <span className="text-blue-600 font-bold text-lg">₹{Number(item.rate).toLocaleString()}</span>
                </LabelItem>
                <LabelItem label="Amount" icon={<svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>}>
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-lg font-bold text-lg">₹{Number(item.amount).toLocaleString()}</span>
                </LabelItem>
              </div>
            </div>
          </div>

          {/* Tax Information Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-orange-50 to-red-50 border-b border-orange-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                  <Percent className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Tax Information</h3>
                  <p className="text-sm text-gray-600">GST breakdown and calculations</p>
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LabelItem label="SGST (%)" icon={<Percent className="w-4 h-4 text-gray-900" />}>
                  <span className="bg-orange-100 text-gray-900 px-3 py-1 rounded-full font-semibold">{item.sgst}%</span>
                </LabelItem>
                <LabelItem label="SGST Amount" icon={<DollarSign className="w-4 h-4 text-gray-900" />}>
                  <span className="text-gray-900 font-semibold">₹{Number(item.sgst_amount || 0).toLocaleString()}</span>
                </LabelItem>
                <LabelItem label="CGST (%)" icon={<Percent className="w-4 h-4 text-gray-900" />}>
                  <span className="bg-red-100 text-gray-900 px-3 py-1 rounded-full font-semibold">{item.cgst}%</span>
                </LabelItem>
                <LabelItem label="CGST Amount" icon={<DollarSign className="w-4 h-4 text-gray-900" />}>
                  <span className="text-gray-900 font-semibold">₹{Number(item.cgst_amount || 0).toLocaleString()}</span>
                </LabelItem>
                <LabelItem label="IGST (%)" icon={<Percent className="w-4 h-4 text-gray-900" />}>
                  <span className="bg-indigo-100 text-gray-900 px-3 py-1 rounded-full font-semibold">{item.igst}%</span>
                </LabelItem>
                <LabelItem label="IGST Amount" icon={<DollarSign className="w-4 h-4 text-gray-900" />}>
                  <span className="text-gray-900 font-semibold">₹{Number(item.igst_amount || 0).toLocaleString()}</span>
                </LabelItem>
              </div>
            </div>
          </div>

          {/* Grand Total Card */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-xl shadow-lg border border-green-700 overflow-hidden">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                    <Calculator className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-green-100 text-sm font-medium">Grand Total (Including Tax)</p>
                    <p className="text-white text-3xl font-bold mt-1">₹{Number(item.grand_total || 0).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}