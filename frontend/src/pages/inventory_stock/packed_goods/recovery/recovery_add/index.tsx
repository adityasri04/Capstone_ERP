import PackedGoodsRecoveryForm, { FormSchema } from "@/components/forms/is_pg_recovery";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { z } from "zod";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import { createInventoryEntry, getItems } from "@/lib/api";

export default function PGRecoveryAdd() {
  const navigate = useNavigate();
  const [items, setItems] = useState<InventoryStockRawMaterial[]>([]);
  const [batches] = useState<InventoryStockRawMaterial[]>([]);
  const [customers, setCustomers] = useState<{ id: string; name: string }[]>([]);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch products from Item Master to ensure full list
        const items = await getItems({ item_type: 8 }); // 8 = Packed Goods
        console.log(`[RecoveryAdd] Fetched ${items?.length || 0} items from Item Master`);
        console.log("[RecoveryAdd] Raw items:", items);
        
        const seen: Record<string, boolean> = {};
        const list = (items || [])
          .map((r: any) => {
            // Use item_code if available, otherwise fall back to name
            const code = (r.item_code && r.item_code.trim() !== "") 
              ? r.item_code 
              : r.item_name || r.name || "";
            const displayName = r.item_name || r.name || 'Unknown Item';
            
            console.log(`[RecoveryAdd] Mapping item:`, { 
              original: { item_code: r.item_code, item_name: r.item_name, name: r.name },
              mapped: { id: String(code), name: displayName }
            });
            
            return {
              id: String(code),
              name: displayName,
              code: String(code),
              uom: r.unit_of_measurement || r.uom || "PCS",
            };
          })
          .filter((m: { id: string | number; name: any; }) => m.id && String(m.id).trim() !== "" && m.name && m.name.trim() !== "" && !seen[m.id] && (seen[m.id] = true));
        
        console.log(`[RecoveryAdd] Final items:`, list);
        setItems(list as any);
        
        // Customers: reuse vendors endpoint output shape as placeholder if no dedicated customers API
        setCustomers([
          { id: "1", name: "ABC Corp" },
          { id: "2", name: "XYZ Pvt Ltd" },
        ]);
      } catch (e) {
        console.error("Error fetching recovery data:", e);
        setItems([]);
        setCustomers([]);
      }
    }
    fetchData();
  }, []);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    try {
      const selected = items.find((i) => String(i.id) === data.item_id);
      if (!selected) {
        toast.error("Please select a product");
        return;
      }
      const qty = parseFloat(data.quantity);
      if (isNaN(qty) || qty <= 0) {
        toast.error("Enter a valid quantity");
        return;
      }

      // Build payload to add a Recovery entry independent of Inward
      const payload = {
        item_code: selected.code || String(selected.id),
        name: selected.name,
        unit_of_measurement: selected.uom || "",
        quantity: qty,
        supplier_name: data.customer_id,
        inward_date: new Date().toISOString().slice(0, 10),
        inward_location: "Recovery",
        supplier_batch_no: "",
        self_batch_no: data.batch_id,
        discount: parseFloat(data.discount || "0") || 0,
        reason_to_dispose: data.reason || "",
        note: data.note || "",
        customer_name: data.customer_id,
        approve_grn: "no",
        inventory_type_id: 5, // Recovery
        item_type_id: 8,
      };

      await createInventoryEntry(payload);
      toast.success("Recovery entry added successfully");
      navigate("/inventory-stock/packed-goods", { state: { refreshRecovery: true } });
    } catch (e) {
      console.error(e);
      toast.error("Failed to add recovery entry");
    }
  };

  return (
    <PackedGoodsRecoveryForm
      onSubmit={onSubmit}
      raw_materials={items}
      batch_no={batches}
      customers={customers}
      onCancel={() => navigate(-1)}
    />
  );
}