import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AutoComplete, Option } from "@/components/autocomplete";
import { createSCOrderItem, searchItems } from "@/lib/api";
import { ArrowLeft, CirclePlus } from "lucide-react";

// This interface defines the structure of the item object from the search
interface ItemMaster {
  id: number;
  name?: string;
  item_name?: string;
  item_description?: string;
  hsn_code?: string;
  batch_no?: string;
  mrp?: number;
  price?: number;
  purchase_rate?: number;
  gst?: number;
  // Add any other fields you need from the item
}

export default function SalesOrderAddItem() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedItem, setSelectedItem] = useState<Option | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [itemSearchQuery, setItemSearchQuery] = useState("");

  // 1. Use useQuery for server-side search, like in enquiry_info/index.tsx
  const { data: itemOptions, isLoading: isSearching } = useQuery(
    ["itemSearch", itemSearchQuery],
    async () => {
      if (itemSearchQuery.length < 2) return [];
      // Using searchItems, which is the theme's pattern
      const items: ItemMaster[] = await searchItems(itemSearchQuery);
      return items.map((i) => ({
        label: i.name || i.item_name || i.item_description || "Unnamed Item",
        value: i.name || i.item_name || i.item_description || "Unnamed Item",
        original: i, // Store the full item object
      }));
    },
    { enabled: itemSearchQuery.length > 1 },
  );

  // 2. Use useMutation for adding the item
  const addMutation = useMutation(
    (itemData: any) => createSCOrderItem(itemData),
    {
      onSuccess: () => {
        toast.success("Item added successfully!");
        queryClient.invalidateQueries(["salesOrder", id]); // Invalidate to refresh info page
        navigate(`/crm/sales-order/information/${id}`);
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || "Failed to add item");
      },
    },
  );

  // 3. Handle submit
  const handleSubmit = () => {
    if (!selectedItem || !selectedItem.original || quantity <= 0 || !id) {
      toast.error("Please select an item and enter a valid quantity.");
      return;
    }

    const item: ItemMaster = selectedItem.original;
    const rate = item.purchase_rate || item.price || 0;
    const gst = item.gst || 0;
    const total_amount = rate * quantity + (rate * quantity * gst) / 100;

    const itemData = {
      sales_order_id: parseInt(id),
      hsn_code: item.hsn_code || "",
      product_name: item.name || item.item_name || item.item_description || "",
      batch_no: item.batch_no || "",
      quantity: quantity,
      mrp: item.mrp || item.price || 0,
      rate: rate,
      sgst: gst / 2, // Split GST
      cgst: gst / 2,
      igst: 0,
      total_gst_amount: gst,
      amount: total_amount,
    };

    addMutation.mutate(itemData);
  };

  return (
    <div className="p-8">
      {/* Back button */}
      <Button
        variant="outline"
        onClick={() => navigate(`/crm/sales-order/information/${id}`)}
        className="mb-4 gap-2"
      >
        <ArrowLeft size={16} />
        Back to Sales Order
      </Button>

      {/* Standard page title and separator */}
      <h1 className="text-3xl font-bold">Add Item to Sales Order</h1>
      <hr className="my-6" />

      {/* Standard "Add Item" layout, copied from enquiry_info/index.tsx
       
      */}
      <div className="flex w-full sm:w-2/3 gap-4 items-end">
        <div className="flex flex-col flex-1">
          <Label className="text-sm font-medium mb-1">
            Search Item from Master
          </Label>
          <AutoComplete
            options={itemOptions || []}
            value={selectedItem}
            onValueChange={setSelectedItem}
            onInputChange={setItemSearchQuery}
            isLoading={isSearching}
            placeholder="Type to search for an item..."
            emptyMessage="No items found."
          />
        </div>
        <div className="flex flex-col w-24">
          <Label className="text-sm font-medium mb-1">Quantity</Label>
          <Input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            min="1"
          />
        </div>
        <Button
          onClick={handleSubmit}
          disabled={addMutation.isLoading}
          className="bg-blue-600 text-white gap-2 hover:bg-blue-700"
        >
          {addMutation.isLoading ? "Adding..." : "Add Item"}
          <CirclePlus size={16} />
        </Button>
      </div>
    </div>
  );
}