import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";
import PackedGoodsRecoveryForm, { FormSchema } from "@/components/forms/is_pg_recovery";
import { z } from "zod";
import { getInventoryEntryById, updateInventoryEntry, getItems } from "@/lib/api";

export default function PGRecoveryEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [items, setItems] = useState<InventoryStockRawMaterial[]>([]);
  const [customers, setCustomers] = useState<{ id: string; name: string }[]>([]);
  const [defaults, setDefaults] = useState<z.infer<typeof FormSchema> | undefined>(undefined);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await getItems({ item_type: 8 });
        const mappedItems = (res || []).map((m: any) => {
          // Use item_code if available, otherwise fall back to name
          const code = (m.item_code && m.item_code.trim() !== "") 
            ? m.item_code 
            : m.item_name || m.name || "";
          const displayName = m.item_name || m.name || 'Unknown Item';
          
          return {
            id: String(code),
            name: displayName,
            code: String(code),
            short_name: m.short_name || "",
            material_type: m.type_name || "",
            uom: m.unit_of_measurement
          };
        }).filter((item: any) => item.id && item.id.trim() !== "" && item.name && item.name.trim() !== "");
        setItems(mappedItems);
        
        const customersList = [
          { id: "1", name: "ABC Corp" },
          { id: "2", name: "XYZ Pvt Ltd" },
        ];
        setCustomers(customersList);
        
        if (id) {
          const entry = await getInventoryEntryById(id, 8);
          console.log("Recovery entry data:", entry);
          
          // Get the correct quantity based on inventory type
          let quantity = "";
          if (entry.inventory_type_id === 5) {
            // Recovery entry
            quantity = entry.recovery_quantity?.toString() || "";
          } else {
            // Fallback to gross_amount
            quantity = entry.gross_amount?.toString() || "";
          }
          
          // Find customer ID by name using the local customersList
          const customerId = customersList.find(c => c.name === entry.customer_name)?.id || "";
          console.log("Customer lookup:", { 
            customerName: entry.customer_name, 
            customerId: customerId,
            availableCustomers: customersList 
          });
          
          // Find the matching item in the mapped items list
          const matchingItem = mappedItems.find((item: { id: any; code: any; name: any; }) => 
            String(item.id) === String(entry.item_code || entry.name || "") ||
            String(item.code) === String(entry.item_code || "") ||
            String(item.name) === String(entry.name || "")
          );
          
          console.log("Item matching:", {
            entryItemCode: entry.item_code,
            entryName: entry.name,
            matchingItem: matchingItem,
            allItems: mappedItems
          });
          
          const defaultValues = {
            item_id: matchingItem ? String(matchingItem.id) : String(entry.item_code || entry.name || ""),
            batch_id: entry.self_batch_no || "",
            quantity: quantity,
            customer_id: customerId,
            discount: String(entry.discount || ""),
            reason: entry.reason_to_dispose || "",
            note: entry.note || "",
          };
          console.log("Setting default values:", defaultValues);
          setDefaults(defaultValues);
        }
      } catch (e) {
        console.error(e);
      }
    }
    fetchData();
  }, [id]);

  const onSubmit = async (data: z.infer<typeof FormSchema>) => {
    if (!id) return;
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
        inventory_type_id: 5,
        item_type_id: 8,
      };

      console.log("Sending update payload:", payload);
      console.log("Updating entry ID:", id);
      
      const updateResult = await updateInventoryEntry(id, payload);
      console.log("Update result:", updateResult);
      toast.success("Recovery entry updated successfully");
      console.log("Navigating back to packed goods with refreshRecovery state");
      // Use replace to ensure the state is preserved
      navigate("/inventory-stock/packed-goods", { 
        state: { refreshRecovery: true },
        replace: false
      });
    } catch (e) {
      console.error(e);
      toast.error("Failed to update entry");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit Entry</h1>
      <hr className="my-4" />
      <PackedGoodsRecoveryForm
        onSubmit={onSubmit}
        raw_materials={items}
        batch_no={[]}
        customers={customers}
        defaultValues={defaults}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}