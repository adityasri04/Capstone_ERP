import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import SubAssemblyGoodsForm from "../../../components/forms/sub_assembly_goods";
import { getSubAssemblyGoodsById, updateSubAssemblyGoods } from "@/lib/api";
import type { SubAssemblyGoods } from "@/types/sub_assembly_goods";
import { useState, useEffect } from "react";

export default function SubAssemblyGoodsEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<SubAssemblyGoods | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      try {
        setLoading(true);
        const data = await getSubAssemblyGoodsById(id!);
        if (!data) {
          toast.error("Sub assembly good not found");
          navigate("/item-master/sub-assembly-goods");
        } else {
          console.log("Sub Assembly Goods Edit - Fetched data:", data);
          console.log("Sub Assembly Goods Edit - HSN Code:", data.hsn_code);
          setItem(data);
        }
      } catch (e) {
        toast.error("Sub assembly good not found");
        navigate("/item-master/sub-assembly-goods");
      } finally {
        setLoading(false);
      }
    }
    fetchItem();
  }, [id, navigate]);

  const handleSubmit = async (data: any) => {
    try {
      await updateSubAssemblyGoods(id!, data);
      toast.success("Sub assembly good updated successfully!");
      navigate("/item-master/sub-assembly-goods");
    } catch (err) {
      toast.error("Failed to update sub assembly good.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 bg-orange-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
          <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <p className="text-gray-600">Loading sub assembly goods...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Sub Assembly Goods
              </h1>
              <p className="text-gray-600 mt-1">Update the sub assembly goods entry in inventory management</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Assembly Information</h2>
                <p className="text-gray-600 text-sm">Update the details for the sub assembly goods</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {item && (
              <SubAssemblyGoodsForm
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
