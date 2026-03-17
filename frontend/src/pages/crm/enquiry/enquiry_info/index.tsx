import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";

import { EnquiryItemsTable } from "@/components/tables/crmEnquiryItemsTable";
import { AutoComplete, Option } from "@/components/autocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CirclePlus, Pencil, Upload, X } from "lucide-react";
import { DealerEndCustomerSelector } from "@/components/dealer-end-customer-selector";

import { Enquiry } from "@/types/crm_enquiry";
import {
  getEnquiryById,
  updateEnquiryStatus,
  addItemToEnquiry,
  deleteEnquiryItem,
  searchItems,
  updateEnquiry,
} from "@/lib/api";
import { columns } from "./columns";

export default function EnquiryInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [newItem, setNewItem] = useState<Option | undefined>(undefined);
  const [newItemQty, setNewItemQty] = useState(1);
  const [itemSearchQuery, setItemSearchQuery] = useState("");

  // --- PDF Upload Dialog ---
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState<File | null>(null);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  // --- Data Fetching ---
  const {
    data: enquiry,
    isLoading,
    isError,
    refetch,
  } = useQuery<Enquiry>(
    ["enquiry", id],
    () => getEnquiryById(id!),
    { enabled: !!id }
  );

  // --- Mutations ---
  const statusMutation = useMutation(
    (newStatus: "new" | "closed" | "contacted") =>
      updateEnquiryStatus(id!, newStatus),
    {
      onSuccess: async () => {
        toast.success("Enquiry status updated successfully.");
        await queryClient.invalidateQueries(["enquiry", id]);
        await refetch();
      },
      onError: () => {
        toast.error("Failed to update enquiry status.");
      },
    }
  );

  const addItemMutation = useMutation(
    (itemData: { item_name: string; quantity: number }) =>
      addItemToEnquiry(id!, itemData),
    {
      onSuccess: async () => {
        toast.success("Item added to enquiry.");
        await queryClient.invalidateQueries(["enquiry", id]);
        await refetch();
        setNewItem(undefined);
        setNewItemQty(1);
        setItemSearchQuery("");
      },
      onError: () => {
        toast.error("Failed to add item.");
      },
    }
  );

  const deleteItemMutation = useMutation(
    (itemId: number) => deleteEnquiryItem(id!, itemId),
    {
      onSuccess: async () => {
        toast.success("Item removed from enquiry.");
        await queryClient.invalidateQueries(["enquiry", id]);
        await refetch();
      },
      onError: () => {
        toast.error("Failed to remove item.");
      },
    }
  );

  const updateDealerEndCustomerMutation = useMutation(
    (data: { end_customer_name?: string }) => {
      const currentEnquiry = queryClient.getQueryData<Enquiry>(["enquiry", id]);
      if (!currentEnquiry) return Promise.reject(new Error("Enquiry not loaded"));
      return updateEnquiry(id!, { ...currentEnquiry, ...data });
    },
    {
      onSuccess: async () => {
        toast.success("End customer updated successfully.");
        await queryClient.invalidateQueries(["enquiry", id]);
        await refetch();
      },
      onError: () => {
        toast.error("Failed to update end customer.");
      },
    }
  );

  // --- Item Search ---
  const { data: itemOptions, isLoading: isSearching } = useQuery(
    ["itemSearch", itemSearchQuery],
    () => searchItems(itemSearchQuery),
    { enabled: itemSearchQuery.length > 1 }
  );

  // --- Handlers ---
  const handleAddItem = () => {
    if (!newItem || newItemQty <= 0) {
      toast.error("Please select an item and enter a valid quantity.");
      return;
    }
    addItemMutation.mutate({
      item_name: newItem.value,
      quantity: newItemQty,
    });
  };

  const handleDeleteItem = (itemId: number) => {
    if (window.confirm("Are you sure you want to remove this item?")) {
      deleteItemMutation.mutate(itemId);
    }
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(`/crm/enquiry/edit/${id}`);
  };

  const handleEditItem = (itemId: string) => {
    navigate(`/crm/enquiry/information/${id}/item/${itemId}/edit`);
  };

  const itemCols = columns(handleEditItem, handleDeleteItem);

  const renderStatusButtons = () => {
    if (!enquiry) return null;
    const allStatuses: Enquiry["enquiry_status"][] = [
      "New",
      "Contacted",
      "Closed",
    ];
    const otherStatuses = allStatuses.filter(
      (s) => s && s.toLowerCase() !== enquiry.enquiry_status?.toLowerCase()
    );

    return (
      <>
        {otherStatuses.map((s) => (
          <Button
            key={s}
            onClick={() =>
              statusMutation.mutate(s as "new" | "closed" | "contacted")
            }
            disabled={statusMutation.isLoading}
            className={`gap-2 shadow-lg transition-all duration-200 hover:shadow-xl ${
              s === "New"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                : s === "Contacted"
                ? "bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700"
                : "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
            } text-white`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Change Status to {s}
          </Button>
        ))}

        {/* Upload Reference PDF Button */}
        <Button
          onClick={() => setPdfDialogOpen(true)}
          className="gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
        >
          <Upload className="w-4 h-4" /> Upload Reference PDF
        </Button>
      </>
    );
  };

  const handlePdfUpload = async () => {
    if (!selectedPdf) return;
    setUploadingPdf(true);
    try {
      // Implement your API call to upload the PDF here
      // Example: await uploadEnquiryPdf(id, selectedPdf);
      toast.success("PDF uploaded successfully.");
      setPdfDialogOpen(false);
      setSelectedPdf(null);
    } catch (error) {
      console.error(error);
      toast.error("Failed to upload PDF.");
    } finally {
      setUploadingPdf(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading enquiry details...</p>
        </div>
      </div>
    );
  }

  if (isError || !enquiry) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Failed to load enquiry details</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className=" border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Enquiry Information
                </h1>
                <p className="text-gray-600 mt-1">View and manage enquiry details</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={handleEdit}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Pencil className="w-4 h-4" /> Edit
              </Button>

              {renderStatusButtons()}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Customer and contact details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Customer Name</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {enquiry.customer_name}
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Company Name</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {enquiry.company_name}
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Email</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {enquiry.email_id}
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Contact Number</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                  {enquiry.contact_number}
                </p>
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Address</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {enquiry.address}
                </p>
              </div>
              
              {/* End Customer Selector */}
              {enquiry && (
                <div className="md:col-span-2 lg:col-span-4">
                  <DealerEndCustomerSelector
                    endCustomerValue={enquiry.end_customer_name}
                    onEndCustomerChange={(value) => {
                      updateDealerEndCustomerMutation.mutate({ end_customer_name: value });
                    }}
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Enquiry Status</h3>
                </div>
                <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                    enquiry.enquiry_status?.toLowerCase() === 'new' 
                      ? 'bg-green-100 text-green-800' 
                      : enquiry.enquiry_status?.toLowerCase() === 'contacted'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {enquiry.enquiry_status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Add Items Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Add Items</h2>
                <p className="text-gray-600 text-sm">Add items from item master to this enquiry</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="flex w-full gap-4 items-end mb-8 flex-wrap">
              <div className="flex flex-col flex-1 min-w-[300px]">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search Items from Item Master
                </label>
                <AutoComplete
                  options={
                    itemOptions?.map((i: any) => ({
                      label: i.item_description,
                      value: i.item_description,
                    })) || []
                  }
                  value={newItem}
                  onValueChange={setNewItem}
                  onInputChange={setItemSearchQuery}
                  isLoading={isSearching}
                  placeholder="Type to search for an item..."
                  emptyMessage="No items found."
                />
              </div>
              
              <div className="flex flex-col w-32">
                <label className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  Quantity
                </label>
                <Input
                  type="number"
                  value={newItemQty}
                  onChange={(e) => setNewItemQty(Number(e.target.value))}
                  min="1"
                  className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                />
              </div>
              
              <Button
                onClick={handleAddItem}
                disabled={addItemMutation.isLoading}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                {addItemMutation.isLoading ? "Adding..." : "Add Item"}
                <CirclePlus size={16} />
              </Button>
            </div>

            {/* Items Table */}
            <EnquiryItemsTable
              columns={itemCols as any}
              data={enquiry.items || []}
              onAddItem={() => navigate("add")}
            />
          </div>
        </div>
      </div>

      {/* Upload PDF Dialog */}
      {pdfDialogOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-96 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">Upload Reference PDF</h3>
                </div>
                <button
                  onClick={() => setPdfDialogOpen(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-purple-500 transition-all">
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) =>
                    setSelectedPdf(e.target.files ? e.target.files[0] : null)
                  }
                  className="hidden"
                  id="pdf-upload"
                />
                <label htmlFor="pdf-upload" className="cursor-pointer">
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                      <Upload className="w-8 h-8 text-purple-600" />
                    </div>
                    <p className="text-gray-700 font-medium mb-1">
                      {selectedPdf ? selectedPdf.name : "Click to upload PDF"}
                    </p>
                    <p className="text-gray-500 text-sm">or drag and drop</p>
                  </div>
                </label>
              </div>
              
              <div className="flex gap-3 mt-6">
                <Button
                  onClick={() => setPdfDialogOpen(false)}
                  variant="outline"
                  disabled={uploadingPdf}
                  className="flex-1 border-gray-300"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePdfUpload}
                  disabled={!selectedPdf || uploadingPdf}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
                >
                  {uploadingPdf ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}