import LabelItem from "@/components/labelItem";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getFinishedGoodsInwardAR } from "@/lib/api";
import { toast } from "sonner";

export default function FGClosingStockInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchItem() {
      if (!id) return;
      
      try {
        setLoading(true);
        const items = await getFinishedGoodsInwardAR();
        const foundItem = items.find((item: any) => item.id === parseInt(id));
        
        if (foundItem) {
          setItem(foundItem);
        } else {
          toast.error("Item not found");
          navigate(-1);
        }
      } catch (error) {
        console.error("Error fetching item:", error);
        toast.error("Failed to fetch item details");
        navigate(-1);
      } finally {
        setLoading(false);
      }
    }

    fetchItem();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="p-8">
        <div className="text-center">Item not found</div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl">Stock Information</h1>
        <button className="bg-blue-600 text-white py-2 px-4">Download Excel</button>
      </div>
        <div className="p-4">
          <h1 className="text-2xl py-4 pt-2">General</h1>
          <div className="grid grid-cols-4 gap-6">
            <LabelItem label="Item Code">{item?.item_code}</LabelItem>
            <LabelItem label="Item Name">{item?.item_name}</LabelItem>
            <LabelItem label="Short Name" className="col-span-2">
              {item?.short_name}
            </LabelItem>
            <LabelItem label="Total Available Quantity">{item?.quantity}</LabelItem>
            <LabelItem label="Type of Material">{item?.type_name}</LabelItem>
            <LabelItem label="Stock Type">{item?.stock_type}</LabelItem>
            <LabelItem label="UOM">{item?.uom}</LabelItem>
            <LabelItem label="Location">{item?.inward_location}</LabelItem>
            <LabelItem label="Batch No">{item?.self_batch_no}</LabelItem>
          </div>

          <button onClick={() => navigate(-1)} className="border border-gray-300 py-2 px-4 mt-8">
            Back
          </button>
        </div>
      </div>
  );
}
