import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import InternalConsumablesForm from "../../../components/forms/internal_consumables";
import { getInternalConsumablesById, updateInternalConsumables } from "@/lib/api";
import type { InternalConsumables } from "@/types/internal_consumables";
import { useState, useEffect } from "react";

export default function InternalConsumablesEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<InternalConsumables | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      try {
        setLoading(true);
        const data = await getInternalConsumablesById(id!);
        if (!data) {
          toast.error("Internal consumable not found");
          navigate("/item-master/internal-consumables");
        } else {
          console.log("Internal Consumables Edit - Fetched data:", data);
          console.log("Internal Consumables Edit - HSN Code:", data.hsn_code);
          setItem(data);
        }
      } catch (e) {
        toast.error("Internal consumable not found");
        navigate("/item-master/internal-consumables");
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
      if (data.item_code !== undefined && data.item_code !== '') payload.item_code = data.item_code;
      if (data.item_name !== undefined && data.item_name !== '') payload.item_name = data.item_name;
      if (data.item_category !== undefined && data.item_category !== '') payload.item_category = data.item_category;
      if (data.item_group !== undefined && data.item_group !== '') payload.item_group = data.item_group;
      if (data.hsn_code !== undefined && data.hsn_code !== '') payload.hsn_code = data.hsn_code;
      if (data.price !== undefined && data.price !== '') payload.price = parseFloat(data.price);
      if (data.default_vendor !== undefined && data.default_vendor !== '') payload.default_vendor = data.default_vendor;
      if (data.shelf_life !== undefined && data.shelf_life !== '') payload.shelf_life = parseInt(data.shelf_life);
      
      await updateInternalConsumables(id!, payload);
      toast.success("Internal consumable updated successfully!");
      navigate("/item-master/internal-consumables");
    } catch (err) {
      toast.error("Failed to update internal consumable.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 bg-violet-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
          <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <p className="text-gray-600">Loading internal consumables...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-violet-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Internal Consumables
              </h1>
              <p className="text-gray-600 mt-1">Update the internal consumables entry in inventory management</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-violet-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Consumable Information</h2>
                <p className="text-gray-600 text-sm">Update the details for the internal consumables</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {item && (
              <InternalConsumablesForm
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
