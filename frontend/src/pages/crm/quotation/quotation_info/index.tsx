import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { QuotationItemsTable } from "@/components/tables/crmQuotationItemsTable";
import { columns } from "./columns";
import { Quotation } from "@/types/crm_quotation";
import { getQuotationById, updateQuotationStatus, addItemToQuotation, deleteQuotationItem, searchItems, updateQuotation } from "@/lib/api";
import { Pencil, FileText, CirclePlus } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { AutoComplete, Option } from "@/components/autocomplete";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DealerEndCustomerSelector } from "@/components/dealer-end-customer-selector";

export default function CRMQuotationInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { id: quotationId } = useParams<{ id: string; itemId: string }>();
  const [newItem, setNewItem] = useState<Option | undefined>(undefined);
  const [newItemQty, setNewItemQty] = useState(1);
  const [itemSearchQuery, setItemSearchQuery] = useState("");

  // --- Data Fetching ---
  const { data: quotation, isLoading, isError } = useQuery<Quotation>(
    ["quotation", id],
    () => getQuotationById(id!),
    { enabled: !!id }
  );

  // --- Mutations ---
  const statusMutation = useMutation(
    (newStatus: 'accepted' | 'rejected' | 'on-hold') => updateQuotationStatus(id!, newStatus),
    {
      onSuccess: async () => {
        toast.success("Quotation status updated.");
        await queryClient.invalidateQueries(["quotation", id]);
      },
      onError: () => {
        toast.error("Failed to update status.");
      },
    }
  );

  const addItemMutation = useMutation(
    (itemData: { item_name: string; quantity: number }) => addItemToQuotation(id!, itemData),
    {
      onSuccess: async () => {
        toast.success("Item added to quotation.");
        await queryClient.invalidateQueries(["quotation", id]);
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
    (itemId: number) => deleteQuotationItem(id!, itemId),
    {
      onSuccess: async () => {
        toast.success("Item removed from quotation.");
        await queryClient.invalidateQueries(["quotation", id]);
      },
      onError: () => {
        toast.error("Failed to remove item.");
      },
    }
  );

  const updateDealerEndCustomerMutation = useMutation(
    (data: { end_customer_name?: string }) => {
      const currentQuotation = queryClient.getQueryData<Quotation>(["quotation", id]);
      if (!currentQuotation) return Promise.reject(new Error("Quotation not loaded"));
      return updateQuotation(id!, { ...currentQuotation, ...data });
    },
    {
      onSuccess: async () => {
        toast.success("End customer updated successfully.");
        await queryClient.invalidateQueries(["quotation", id]);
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
  const handleEdit = () => {
    if (!id) return;
    navigate(`/crm/quotation/edit/${id}`);
  };

  const handleAddItem = () => {
    if (!newItem || newItemQty <= 0) {
      return toast.error("Please select an item and enter a valid quantity.");
    }
    addItemMutation.mutate({ item_name: newItem.value, quantity: newItemQty });
  };

  const handleDeleteItem = (itemId: number) => {
    if (window.confirm("Are you sure you want to remove this item?")) {
      deleteItemMutation.mutate(itemId);
    }
  };

  function onEditItem(itemId: string): void {
    navigate(`/crm/quotation/information/${quotationId}/item/${itemId}/edit`)
  }

  const cols = columns(onEditItem, handleDeleteItem);

  // --- Render Logic ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading quotation details...</p>
        </div>
      </div>
    );
  }

  if (isError || !quotation) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Failed to load quotation details</p>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case 'accepted': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      case 'on-hold': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderStatusButtons = () => {
    const allStatuses: Quotation["status"][] = ["accepted", "rejected", "on-hold"];
    const otherStatuses = allStatuses.filter((s) => s.toLowerCase() !== quotation.status.toLowerCase());

    return otherStatuses.map((s) => (
      <button
        key={s}
        onClick={() => statusMutation.mutate(s.toLowerCase() as 'accepted' | 'rejected' | 'on-hold')}
        disabled={statusMutation.isLoading}
        className={`px-4 py-2 rounded-lg flex gap-x-2 items-center text-white capitalize font-medium shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 ${
          s === "accepted"
            ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            : s === "rejected"
              ? "bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
              : "bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700"
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Change to {s}
      </button>
    ));
  };

  const generalFields = [
    { label: "Quotation ID", key: "quotation_id" },
    { label: "Enquiry ID", key: "enquiry_id" },
    { label: "Customer Name", key: "customer_name" },
    { label: "End Customer Name", key: "end_customer_name" },
    { label: "Quotation Date", key: "quotation_date", format: true },
    { label: "Validity", key: "validity" },
    { label: "Contact Number", key: "contact_number" },
    { label: "Email", key: "email_id" },
    { label: "Address", key: "address", icon: "📍", fullWidth: true },
  ];

  const additionalFields = [
    { label: "Reference", key: "reference" },
    { label: "Delivery Schedule", key: "delivery_schedule" },
    { label: "Payment Terms", key: "payment_terms" },
    { label: "Transportation", key: "transportation" },
    { label: "Warranty Period", key: "warranty_period" },
    { label: "Total Amount", key: "total", currency: true },
    { label: "Total Amount with GST", key: "grand_total", currency: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className=" border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Quotation Information
                </h1>
                <p className="text-gray-600 mt-1">View and manage quotation details</p>
              </div>
            </div>
            
            <div className="flex gap-3 flex-wrap">
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
                <FileText className="w-4 h-4" />
                <span>Upload Quotation</span>
              </button>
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
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                  <p className="text-gray-600 text-sm">Basic quotation and customer details</p>
                </div>
              </div>
              <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium capitalize border ${getStatusColor(quotation.status)}`}>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {quotation.status}
              </span>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalFields.map(({ label, key, icon, format, fullWidth }) => (
                <div 
                  key={key} 
                  className={`space-y-2 ${fullWidth ? 'md:col-span-2 lg:col-span-3' : ''}`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{icon}</span>
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {format && quotation[key as keyof Quotation] 
                      ? formatDate(quotation[key as keyof Quotation] as string)
                      : (() => {
                          const value = quotation[key as keyof Quotation];
                          if (Array.isArray(value)) return "-";
                          return value || "-";
                        })()}
                  </p>
                </div>
              ))}
              
              {/* End Customer Selector */}
              {quotation && (
                <div className="md:col-span-2 lg:col-span-3">
                  <DealerEndCustomerSelector
                    endCustomerValue={quotation.end_customer_name}
                    onEndCustomerChange={(value) => {
                      updateDealerEndCustomerMutation.mutate({ end_customer_name: value });
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>



        {/* Items Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Items List</h2>
                <p className="text-gray-600 text-sm">Manage quotation items and quantities</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {/* Add Item Form */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 mb-6">
              <div className="flex items-center space-x-2 mb-4">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <h3 className="text-lg font-semibold text-gray-900">Add Items from Item Master</h3>
              </div>
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    Item Name
                  </label>
                  <AutoComplete
                    options={itemOptions?.map((i: any) => ({ label: i.item_description, value: i.item_description })) || []}
                    value={newItem}
                    onValueChange={setNewItem}
                    onInputChange={setItemSearchQuery}
                    isLoading={isSearching}
                    placeholder="Type to search for an item..."
                    emptyMessage="No items found."
                  />
                </div>
                <div className="w-32">
                  <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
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
                    className="border-gray-300 focus:border-green-500 focus:ring-green-500 shadow-sm"
                  />
                </div>
                <Button 
                  onClick={handleAddItem}  
                  disabled={addItemMutation.isLoading} 
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {addItemMutation.isLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </>
                  ) : (
                    <>
                      <CirclePlus size={16} className="mr-2" />
                      Submit
                    </>
                  )}
                </Button>
              </div>
            </div>

            <QuotationItemsTable
              columns={cols as any}
              data={quotation.items || []}
              onAddItem={() => navigate("add")}
            />
          </div>
        </div>

                {/* Additional Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Additional Information</h2>
                <p className="text-gray-600 text-sm">Terms, conditions, and pricing details</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {additionalFields.map(({ label, key, currency }) => (
                <div key={key} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {currency && quotation[key as keyof Quotation] 
                      ? `₹${quotation[key as keyof Quotation]}`
                      : (() => {
                          const value = quotation[key as keyof Quotation];
                          if (Array.isArray(value)) return "-";
                          return value || "-";
                        })()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}