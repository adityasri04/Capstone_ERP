import ProductFormulationForm from "@/components/forms/productFormulation";
import api from "@/lib/api";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RawMaterial } from "@/types/raw_material";

export default function ProductFormulationAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [material, setMaterial] = useState<RawMaterial[]>([]);

  useEffect(() => {
    async function fetchItems() {
      const [res1, res2] = await Promise.all([
        api.get("/item-master?item_type=1"),
        api.get("/item-master?item_type=2"),
      ]);

      const data1 = res1.data.payload ?? [];
      const data2 = res2.data.payload ?? [];

      const combinedItems = [...data1, ...data2];

      setMaterial(combinedItems);
    }

    fetchItems();
  }, []);

  const onSubmit = async (data: {
    item_master_id?: string;
    rm_pm_item_id: string;
  }) => {
    try {
      data.item_master_id = id as string;
      await api.post("/bom/product-items", {
        name: "Auto-Created Component",
        quantitly_in_product: 1,
        item_master_id: Number(data.item_master_id),
        rm_pm_item_id: Number(data.rm_pm_item_id),
        allocated_status: "Allocated",
      });
      navigate(-1);
    } catch (err) {
      toast("Something went wrong. Please try again.");
    }
  };


  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Product Formulation</h1>
      <hr className="my-4" />

      <ProductFormulationForm
        onSubmit={onSubmit}
        items={material ?? []}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
