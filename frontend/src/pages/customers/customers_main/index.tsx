import { useQuery, useMutation, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CustomerTable } from "@/components/tables/customerTable";
import { columns as customerColumns } from "./columns";
import { dealerColumns } from "./dealerCols"; 
import { Customer as CustomerType } from "@/types/customers.d";
import { getCustomers, deleteCustomer } from "@/lib/api";
import React from "react";

export default function Customers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewType, setViewType] = React.useState<"customer" | "dealer">("customer");

  const { data, isLoading, error } = useQuery(
    ["customers", viewType],
    () => getCustomers(viewType),
    { keepPreviousData: true }
  );

  const deleteMutation = useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      queryClient.invalidateQueries(["customers", viewType]);
    },
    onError: () => {
      toast.error("Failed to delete customer");
    },
  });

  const handleEdit = (id: string) => {
    navigate(`/customers/edit/${id}`);
  };

  const onDelete = (id: string) => {
    deleteMutation.mutate(id);
  };

  const handleRowClick = (customer: CustomerType) => {
    if (customer && customer.customer_id) {
      navigate(`/customers/information/${customer.customer_id}`);
    } else {
      console.error("Navigation failed: Customer or customer_id is missing.", customer);
      toast.error("Could not open customer details: ID is missing.");
    }
  };

  const cols = viewType === "customer" ? customerColumns(handleEdit, onDelete) : dealerColumns(handleEdit, onDelete);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-lg text-gray-600">Loading {viewType}s...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <svg className="w-12 h-12 text-red-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className="text-lg text-red-600">Error loading {viewType}s</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${viewType === "customer" ? "bg-blue-600" : "bg-purple-600"} rounded-lg flex items-center justify-center shadow-md`}>
                {viewType === "customer" ? (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {viewType === "customer" ? "Customer" : "Dealer"} Management
                </h1>
                <p className="text-gray-600 mt-1">
                  Manage your {viewType}s and their information
                </p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className={`${viewType === "customer" ? "bg-blue-50 border-blue-200" : "bg-purple-50 border-purple-200"} border px-4 py-3 rounded-lg`}>
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 ${viewType === "customer" ? "bg-blue-100" : "bg-purple-100"} rounded-full flex items-center justify-center`}>
                    <svg className={`w-4 h-4 ${viewType === "customer" ? "text-blue-600" : "text-purple-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className={`text-sm font-medium ${viewType === "customer" ? "text-blue-700" : "text-purple-700"}`}>
                      Total {viewType === "customer" ? "Customers" : "Dealers"}
                    </div>
                    <div className={`text-xl font-bold ${viewType === "customer" ? "text-blue-900" : "text-purple-900"}`}>
                      {data?.length || 0}
                    </div>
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
                    <div className="text-sm font-medium text-green-700">Active Records</div>
                    <div className="text-xl font-bold text-green-900">{data?.length || 0}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <CustomerTable
              columns={cols}
              data={data || []}
              onAddItem={() => navigate("add")}
              onRowClick={handleRowClick}
              viewType={viewType}
              onViewTypeChange={setViewType}
            />
          </div>
        </div>
      </div>
    </div>
  );
}