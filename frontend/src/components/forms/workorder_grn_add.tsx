
import { MouseEventHandler, useState } from "react";

interface WorkorderGRNAddProps {
  workorderId: string;
  items: any[];
  onClose: MouseEventHandler<HTMLButtonElement> | undefined;
  onSubmit?: (grnData: any) => void;
}

export default function WorkorderGRNAdd({ workorderId, items, onClose, onSubmit }: WorkorderGRNAddProps) {
  const [grnNo, setGrnNo] = useState("");
  const [grnDate, setGrnDate] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [transporterName, setTransporterName] = useState("");
  const [approveGRN, setApproveGRN] = useState("Yes");
  const [grnQty, setGrnQty] = useState<{ [itemId: string]: number }>(
    (items || []).reduce((acc, item) => {
      if (item && item.item_id) {
        acc[item.item_id] = item.quantity || 0;
      }
      return acc;
    }, {} as { [itemId: string]: number })
  );

  // Helper function to safely format currency values
  const formatCurrency = (value: any): string => {
    if (value === null || value === undefined || value === '') {
      return '0.00';
    }
    const numValue = Number(value);
    if (isNaN(numValue)) {
      return '0.00';
    }
    return numValue.toFixed(2);
  };

  const handleQtyChange = (itemId: string, value: number) => {
    if (itemId) {
      setGrnQty((prev) => ({ ...prev, [itemId]: value }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Collect all form data
    const grnData = {
      grn_number: grnNo,
      grn_date: grnDate,
      received_by: supplierName,
      remarks: transporterName,
    };
    
    if (onSubmit) {
      onSubmit(grnData);
    } else {
      // Fallback to direct API call
      fetch("/api/workorder/grn", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(grnData),
      })
        .then(async (res) => {
          if (!res.ok) throw new Error("Failed to create GRN");
          const data = await res.json();
          console.log("GRN created:", data);
          if (onClose) onClose({} as any);
        })
        .catch((err) => {
          console.error("Error creating GRN:", err);
        });
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Create GRN for Workorder {workorderId}</h2>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block mb-1">GRN No.</label>
          <input className="border p-1 rounded w-full" value={grnNo} onChange={e => setGrnNo(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">GRN Date</label>
          <input className="border p-1 rounded w-full" type="date" value={grnDate} onChange={e => setGrnDate(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Supplier Name</label>
          <input className="border p-1 rounded w-full" value={supplierName} onChange={e => setSupplierName(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Transporter Name</label>
          <input className="border p-1 rounded w-full" value={transporterName} onChange={e => setTransporterName(e.target.value)} />
        </div>
        <div>
          <label className="block mb-1">Approve GRN</label>
          <select className="border p-1 rounded w-full" value={approveGRN} onChange={e => setApproveGRN(e.target.value)}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </div>
        <h4 className="font-semibold mt-4 mb-2">GRN Items</h4>
        {items && Array.isArray(items) && items.length > 0 ? (
          <table className="min-w-full border mb-4">
            <thead>
              <tr>
                <th className="px-2 py-1 border-b text-left">S.No</th>
                <th className="px-2 py-1 border-b text-left">Item Name</th>
                <th className="px-2 py-1 border-b text-left">Batch No</th>
                <th className="px-2 py-1 border-b text-left">Material Code</th>
                <th className="px-2 py-1 border-b text-left">HSN Code</th>
                <th className="px-2 py-1 border-b text-left">Quantity</th>
                <th className="px-2 py-1 border-b text-left">Unit Price</th>
                <th className="px-2 py-1 border-b text-left">Total Per Item</th>
                <th className="px-2 py-1 border-b text-left">GRN Qty</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={item?.item_id || idx}>
                  <td className="px-2 py-1 border-b">{idx + 1}</td>
                  <td className="px-2 py-1 border-b font-medium">{item?.item_name || "N/A"}</td>
                  <td className="px-2 py-1 border-b">{item?.batch_no || "N/A"}</td>
                  <td className="px-2 py-1 border-b">{item?.material_code || "N/A"}</td>
                  <td className="px-2 py-1 border-b">{item?.hsn_code || "N/A"}</td>
                  <td className="px-2 py-1 border-b">{item?.quantity || 0}</td>
                  <td className="px-2 py-1 border-b">₹{formatCurrency(item?.unit_price)}</td>
                  <td className="px-2 py-1 border-b font-medium">₹{formatCurrency(item?.total_per_item)}</td>
                  <td className="px-2 py-1 border-b">
                    <input
                      className="border p-1 rounded w-20"
                      type="number"
                      min={0}
                      max={item?.quantity || 0}
                      value={grnQty[item?.item_id] || 0}
                      onChange={e => handleQtyChange(item?.item_id, Number(e.target.value))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-gray-400 mb-4">No items found for this workorder.</div>
        )}
        <div className="flex gap-4 mt-4">
          <button type="button" className="border rounded px-4 py-2" onClick={onClose}>Cancel</button>
          <button type="submit" className="bg-blue-600 text-white rounded px-4 py-2">Create GRN</button>
        </div>
      </form>
    </div>
  );
}
