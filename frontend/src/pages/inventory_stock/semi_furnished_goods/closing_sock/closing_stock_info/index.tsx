import LabelItem from "@/components/labelItem";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getClosingStockDetails } from "@/lib/api";

export default function SFClosingStockInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    getClosingStockDetails(6, id)
      .then((data) => setItem(data || null))
      .catch(() => setItem(null));
  }, [id]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl">Stock Information</h1>
        <button className="bg-blue-600 text-white py-2 px-4">Download Excel</button>
      </div>
        <div className="p-4">
          <h1 className="text-2xl py-4 pt-2">General</h1>
          <div className="grid grid-cols-4 gap-6">
            <LabelItem label="Item Code">{item?.item_code || "N/A"}</LabelItem>
            <LabelItem label="Item Name">{item?.name || item?.item_name || "N/A"}</LabelItem>
            <LabelItem label="Total Available Quantity">{item?.quantity ?? "N/A"}</LabelItem>
            <LabelItem label="UOM">{item?.unit_of_measurement || item?.uom || "N/A"}</LabelItem>
            <LabelItem label="Location">{item?.inward_location || "N/A"}</LabelItem>
            <LabelItem label="Batch No">{item?.self_batch_no || id}</LabelItem>
          </div>

          <button onClick={() => navigate(-1)} className="border border-gray-300 py-2 px-4 mt-8">
            Back
          </button>
        </div>
      </div>
  );
}
