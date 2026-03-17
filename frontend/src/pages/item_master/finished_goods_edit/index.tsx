import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import FinishedGoodsForm from "@/components/forms/finished_goods";
import { getFinishedGoodsById, updateFinishedGoods } from "@/lib/api";
import type { FinishedGoods } from "@/types/finished_goods";

export default function FinishedGoodsEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<FinishedGoods | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      try {
        setLoading(true);
        const data = await getFinishedGoodsById(id!);
        if (!data) {
          toast.error("Finished good not found");
          navigate("/item-master/finished-goods");
        } else {
          console.log("Finished Goods Edit - Fetched data:", data);
          console.log("Finished Goods Edit - HSN Code:", data.hsn_code);
          setItem(data);
        }
      } catch (e) {
        toast.error("Finished good not found");
        navigate("/item-master/finished-goods");
      } finally {
        setLoading(false);
      }
    }
    fetchItem();
  }, [id, navigate]);

  const handleSubmit = async (data: any) => {
    try {
      // Only include fields that are actually provided (not empty strings or undefined)
      const payload: any = {};
      
      // Only add fields that have actual values
      if (data.item_name !== undefined && data.item_name !== '') payload.item_name = data.item_name;
      if (data.short_name !== undefined && data.short_name !== '') payload.short_name = data.short_name;
      if (data.purchase_rate !== undefined && data.purchase_rate !== '') payload.purchase_rate = parseFloat(data.purchase_rate);
      if (data.mrp !== undefined && data.mrp !== '') payload.mrp = parseFloat(data.mrp);
      if (data.gst !== undefined && data.gst !== '') payload.gst = parseFloat(data.gst);
      if (data.discount !== undefined && data.discount !== '') payload.discount = parseFloat(data.discount);
      if (data.pack_size !== undefined && data.pack_size !== '') payload.pack_size = data.pack_size;
      if (data.unit_of_measurement !== undefined && data.unit_of_measurement !== '') payload.unit_of_measurement = data.unit_of_measurement;
      if (data.minimum_alert_level !== undefined && data.minimum_alert_level !== '') payload.minimum_alert_level = parseInt(data.minimum_alert_level);
      if (data.item_category !== undefined && data.item_category !== '') payload.item_category = data.item_category;
      if (data.hsn_code !== undefined && data.hsn_code !== '') payload.hsn_code = data.hsn_code;
      
      await updateFinishedGoods(id!, payload);
      toast.success("Finished good updated successfully!");
      navigate("/item-master/finished-goods");
    } catch (err) {
      toast.error("Failed to update finished good.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
          <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <p className="text-gray-600">Loading finished goods...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Finished Goods
              </h1>
              <p className="text-gray-600 mt-1">Update the finished goods entry in inventory management</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Product Information</h2>
                <p className="text-gray-600 text-sm">Update the details for the finished goods</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {item && (
              <FinishedGoodsForm
                onSubmit={handleSubmit}
                onCancel={() => navigate(-1)}
                key={item.id}
                defaultValues={item}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
