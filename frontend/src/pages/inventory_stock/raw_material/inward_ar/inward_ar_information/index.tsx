import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getGRNByInventoryId, getInventoryById, deleteInventoryEntry } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface GRNData {
  id: number;
  grn_no: string;
  grn_date: string;
  purchase_order_no: string;
  invoice_no: string;
  supplier_name: string;
  transporter_name: string;
  approve_grn: 'yes' | 'no';
  inventory_id: number;
  rejected_qty: number;
  recieved_qty: number;
  ordered_qty: number;
  po_item_id: number;
}

interface InventoryData {
  id: number;
  name: string;
  item_code: string;
  quantity: number;
  purchase_rate: number;
  supplier_name: string;
  inward_date: string;
  inward_location: string;
  supplier_batch_no: string;
  self_batch_no: string;
  note: string;
}

export default function InwardARInformation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [grnData, setGrnData] = useState<GRNData | null>(null);
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch inventory data first
        const inventory = await getInventoryById(Number(id), 1); // item_type_id = 1 for Raw Material
        setInventoryData(inventory);
        
        // Check if this is a PO entry and fetch GRN data
        if (inventory?.note === "PO_ENTRY") {
          const grn = await getGRNByInventoryId(Number(id));
          setGrnData(grn);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast.error("Failed to load entry information");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleEdit = () => {
    if (inventoryData?.note === "PO_ENTRY") {
      navigate(`/inventory-stock/raw-material/inward-ar/edit/${id}?type=po`);
    } else {
      navigate(`/inventory-stock/raw-material/inward-ar/edit/${id}?type=material`);
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this entry? This will also delete any associated GRN records.")) {
      try {
        await deleteInventoryEntry(Number(id));
        toast.success("Entry and associated GRN records deleted successfully");
        navigate(-1);
      } catch (error) {
        console.error("Error deleting entry:", error);
        toast.error("Failed to delete entry");
      }
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }

  if (!inventoryData) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Entry not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Entry Information</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleEdit}
            className="flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit
          </Button>
          <Button
            variant="outline"
            onClick={handleDelete}
            className="flex items-center gap-2 text-red-600 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      {/* Entry Type Badge */}
      <div className="mb-6">
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
          inventoryData.note === "PO_ENTRY" 
            ? "bg-blue-100 text-blue-800" 
            : "bg-green-100 text-green-800"
        }`}>
          {inventoryData.note === "PO_ENTRY" ? "Purchase Order Entry" : "Material Entry"}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inventory Information */}
        <div className="space-y-6">
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Inventory Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Item Name</label>
                  <p className="text-lg">{inventoryData.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Item Code</label>
                  <p className="text-lg">{inventoryData.item_code}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Quantity</label>
                  <p className="text-lg">{inventoryData.quantity}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Purchase Rate</label>
                  <p className="text-lg">₹{inventoryData.purchase_rate}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Supplier</label>
                  <p className="text-lg">{inventoryData.supplier_name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Entry Date</label>
                  <p className="text-lg">{new Date(inventoryData.inward_date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Location</label>
                  <p className="text-lg">{inventoryData.inward_location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Self Batch No.</label>
                  <p className="text-lg">{inventoryData.self_batch_no}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Supplier Batch No.</label>
                <p className="text-lg">{inventoryData.supplier_batch_no}</p>
              </div>
            </div>
          </div>
        </div>

        {/* GRN Information (only for PO entries) */}
        {inventoryData.note === "PO_ENTRY" && grnData && (
          <div className="space-y-6">
            <div className="bg-white border rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4">GRN Details</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">GRN Number</label>
                    <p className="text-lg font-mono">{grnData.grn_no}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">GRN Date</label>
                    <p className="text-lg">{new Date(grnData.grn_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Purchase Order No.</label>
                    <p className="text-lg">{grnData.purchase_order_no}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Invoice No.</label>
                    <p className="text-lg">{grnData.invoice_no || "N/A"}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Transporter Name</label>
                  <p className="text-lg">{grnData.transporter_name || "N/A"}</p>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Ordered Qty</label>
                    <p className="text-lg font-semibold">{grnData.ordered_qty}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Received Qty</label>
                    <p className="text-lg font-semibold text-green-600">{grnData.recieved_qty}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Rejected Qty</label>
                    <p className="text-lg font-semibold text-red-600">{grnData.rejected_qty}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">GRN Status</label>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ml-2 ${
                    grnData.approve_grn === 'yes' 
                      ? "bg-green-100 text-green-800" 
                      : "bg-red-100 text-red-800"
                  }`}>
                    {grnData.approve_grn === 'yes' ? 'Approved' : 'Rejected'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
