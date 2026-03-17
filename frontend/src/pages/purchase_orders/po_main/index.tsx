import { useEffect, useState } from "react";
import { POTable } from "@/components/tables/poTable";
import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { PurchaseOrder } from "@/types/purchase_order";
import { getAllPurchaseOrders, deletePurchaseOrder, getPurchaseOrderWithDetails } from "@/lib/api";
import { toast } from "sonner";
import html2pdf from "html2pdf.js";

// Simple Confirmation Dialog Component
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

// Updated Preview Dialog Component with Download + Print + PDF Layout
const PreviewDialog = ({
  isOpen,
  onClose,
  po,
}: {
  isOpen: boolean;
  onClose: () => void;
  po: PurchaseOrder | null;
}) => {
  if (!isOpen || !po) return null;
  const items = po.po_items || po.items_list || po.items || [];

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const element = document.getElementById("po-preview-area");
    if (!element) {
      toast.error("Failed to find preview area for PDF generation");
      return;
    }
    const opt = {
      margin: 0.2,
      filename: `${po.po_no || "PURCHASE_ORDER"}.pdf`,
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "a4", orientation: "portrait" as "portrait" },
    };
    // narrow the options to avoid TS union-widening issues when passing to html2pdf
    html2pdf().set(opt as any).from(element).save();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-5xl w-full mx-4">

        {/* -------- Buttons -------- */}
        <div className="flex justify-end gap-3 mb-4">
          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Print
          </button>
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 text-black rounded hover:bg-gray-400"
          >
            Close
          </button>
        </div>

        {/* -------- Formatted PO Layout -------- */}
        <div id="po-preview-area" className="text-[14px] leading-tight p-6 bg-white text-black rounded-md shadow-sm border">
          {/* Header */}
          <div className="flex justify-between border-b pb-3 mb-4 items-start">
            <div className="flex-1">
              <div className="inline-flex items-center gap-3">
                <div className=" text-[#b16314] px-3 py-1 text-2xl rounded-md font-semibold">AR ENGG AND <br /> INNOVATIONS PVT. LTD.</div>
              </div>
              <div className="mt-3 text-sm text-gray-700">
                {po.company_address || po.address || ""}
              </div>
            </div>
            <div className="w-56 text-right">
              <div className="font-bold text-xl text-[#b16314]">PURCHASE ORDER</div>
              <div className="text-sm text-gray-700 mt-1">PO #: <b className="text-gray-900">{po.po_no}</b></div>
              <div className="text-sm text-gray-700">Date: <b className="text-gray-900">{po.date || (po.delivery_schedule ? new Date(po.delivery_schedule).toLocaleDateString() : "-")}</b></div>
            </div>
          </div>

          {/* Vendor/Ship To */}
          <div className="grid grid-cols-2 gap-6 mb-4">
            <div className="p-3 border rounded bg-gray-50">
              <div className="bg-[#b16314] mb-1">
              <div className="font-semibold text-white p-2">VENDOR</div> </div>
              <div className="text-gray-800">{po.vendor_name}</div>
              <div className="text-gray-700">{po.vendor_address}</div>
              {po.email_id && <div className="text-gray-700">{po.email_id}</div>}
              {po.vendor_gstin && <div className="text-gray-700">GSTIN: {po.vendor_gstin}</div>}
            </div>
            <div className="p-3 border rounded bg-gray-50">
              <div className="bg-[#b16314] mb-1">
              <div className="font-semibold text-white p-2">SHIP TO</div> </div>
              <div className="text-gray-800">{po.shipping_name}</div>
              <div className="text-gray-700">{po.shipping_address}</div>
              {po.shipping_contact_no && <div className="text-gray-700">{po.shipping_contact_no}</div>}
              {po.shipping_gstin && <div className="text-gray-700">GSTIN: {po.shipping_gstin}</div>}
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto border rounded">
            <table className="w-full table-auto text-sm">
              <thead className="bg-[#b16314] text-white">
                <tr>
                  <th className="border px-3 py-2 text-left font-semibold">SR</th>
                  <th className="border px-3 py-2 text-left font-semibold">DESCRIPTION</th>
                  <th className="border px-3 py-2 text-left font-semibold">MATERIAL CODE</th>
                  <th className="border px-3 py-2 text-left font-semibold">HSN</th>
                  <th className="border px-3 py-2 text-right font-semibold">QTY</th>
                  <th className="border px-3 py-2 text-right font-semibold">UNIT PRICE</th>
                  <th className="border px-3 py-2 text-right font-semibold">TOTAL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items && items.length > 0 ? (
                  items.map((it: any, i: number) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-orange-50/30"}>
                      <td className="px-3 py-2">{i + 1}</td>
                      <td className="px-3 py-2">{it.item_name || it.description || "-"}</td>
                      <td className="px-3 py-2">{it.material_code || it.material || "-"}</td>
                      <td className="px-3 py-2">{it.hsn_code || "-"}</td>
                      <td className="px-3 py-2 text-right">{it.quantity || it.qty || "-"}</td>
                      <td className="px-3 py-2 text-right">{it.unit_price?.toFixed?.(2) || it.unit_price || "-"}</td>
                      <td className="px-3 py-2 text-right">{it.total?.toFixed?.(2) || it.total_per_item || "-"}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center border py-4">No Items</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mt-4">
            <div className="w-full sm:w-1/2 border rounded bg-white p-4 shadow-sm ml-auto">
              <div className="text-sm text-[#b16314] font-semibold mb-3">Amount Summary</div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Subtotal</span>
                <span className="text-gray-800 font-medium">₹ {po.subtotal || po.taxable_total || '-'}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">GST {po.gst_rate || 18}%</span>
                <span className="text-gray-800 font-medium">₹ {po.gst_amount || '-'}</span>
              </div>
              <div className="border-t mt-2 pt-2 flex justify-between items-baseline">
                <div className="text-sm text-[#b16314] font-semibold">Total</div>
                <div className="text-lg font-bold text-gray-900">₹ {po.total_amount || '-'}</div>
              </div>
            </div>
          </div>

          {/* Terms & Conditions */}
          {/* {po.terms_conditions && (
            <div className="mt-4 text-[13px]">
              <h3 className="font-semibold mb-1">TERMS & CONDITIONS</h3>
              {po.terms_conditions.split("\n").map((t: string, i: number) => (
                <div key={i}>• {t}</div>
              ))}
            </div>
          )} */}

          {/* Signature */}
          <div className="flex justify-between mt-8">
            <div className="text-center w-1/2">
              <div className="border-t mt-8 w-64 mx-auto"></div>
              <div className="text-sm text-gray-600 mt-1">MAKER</div>
            </div>
            <div className="text-center w-1/2">
              <div className="border-t mt-8 w-64 mx-auto"></div>
              <div className="text-sm text-gray-600 mt-1">AUTHORIZER</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function PurchaseOrders() {
  const navigate = useNavigate();
  const [data, setData] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewPO, setPreviewPO] = useState<PurchaseOrder | null>(null);

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);
      const response = await getAllPurchaseOrders();
      setData(response || []);
    } catch (error) {
      console.error("Error fetching purchase orders:", error);
      toast.error("Failed to fetch purchase orders");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchaseOrders();
  }, []);

  const handleEdit = (po_id: string) => navigate(`edit/${po_id}`);

  const handleDeleteClick = (po_id: string) => {
    setItemToDelete(po_id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;
    try {
      await deletePurchaseOrder(itemToDelete);
      toast.success("Purchase Order deleted successfully");
      fetchPurchaseOrders();
    } catch (error) {
      toast.error("Failed to delete purchase order");
    } finally {
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleRowClick = () => {};

  const handlePreview = async (po_id: string) => {
    try {
      // Try to fetch full PO details (includes items)
      const details = await getPurchaseOrderWithDetails(po_id);
      // getPurchaseOrderWithDetails returns { purchaseOrder, items, total }
      const poFromApi = details?.purchaseOrder || details;
      const itemsFromApi = details?.items || [];

      // Ensure items are available under a field our preview expects (po_items)
      const mergedPO = {
        ...(poFromApi || {}),
        po_items: itemsFromApi,
      };

      setPreviewPO(mergedPO);
      setPreviewOpen(true);
    } catch (error) {
      console.error("Failed to fetch PO details for preview:", error);
      // Fallback: try to show what we already have in `data`
      const found = data.find((d) => String(d.po_id) === String(po_id) || String(d.id) === String(po_id));
      setPreviewPO(found || null);
      setPreviewOpen(!!found);
      toast.error("Failed to load full purchase order details for preview");
    }
  };

  const cols = columns(handleEdit, handleDeleteClick, handlePreview);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Purchase Orders</h1>
                <p className="text-gray-600 mt-1">Manage and track all purchase orders</p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-6 text-center py-8">Loading purchase orders...</div>
          </div>
        </div>
      </div>
    );
  }

  const openOrders = data.filter(po => po.status === "Open").length;
  const closedOrders = data.filter(po => po.status === "Close").length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Purchase Orders</h1>
                <p className="text-gray-600 mt-1">Manage and track all purchase orders</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-blue-700">Total Orders</div>
                    <div className="text-xl font-bold text-blue-900">{data.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-green-700">Open Orders</div>
                    <div className="text-xl font-bold text-green-900">{openOrders}</div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-700">Closed Orders</div>
                    <div className="text-xl font-bold text-gray-700">{closedOrders}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <POTable
              columns={cols}
              data={data}
              onAddItem={() => navigate("add")}
              onRowClick={handleRowClick}
            />
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <ConfirmDialog
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Purchase Order"
        message="Are you sure you want to delete this purchase order? This action cannot be undone and will remove all associated items."
      />
      <PreviewDialog
        isOpen={previewOpen}
        onClose={() => setPreviewOpen(false)}
        po={previewPO}
      />
    </div>
  );
}
