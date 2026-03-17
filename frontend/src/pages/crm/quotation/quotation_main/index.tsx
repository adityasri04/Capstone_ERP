import { useQuery, useMutation, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CrmQuotationTable } from "@/components/tables/crmQuotationTable";
import { columns } from "./columns";
import { Quotation } from "@/types/quotations";
import { getAllQuotations, deleteQuotation } from "@/lib/api";
import { ColumnDef } from "@tanstack/react-table";

export default function QuotationMain() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: quotations, isLoading, isError } = useQuery<Quotation[]>({
    queryKey: ["quotations"],
    queryFn: getAllQuotations,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteQuotation,
    onSuccess: () => {
      toast.success("Quotation deleted successfully.");
      queryClient.invalidateQueries(["quotations"]);
    },
    onError: () => {
      toast.error("Failed to delete quotation.");
    },
  });

  const handleEdit = (id: string) => {
    navigate(`/crm/quotation/edit/${id}`);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this quotation?")) {
      deleteMutation.mutate(id);
    }
  };

  const cols = columns(handleEdit, handleDelete) as ColumnDef<Quotation, unknown>[];

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Failed to load quotations</p>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const totalQuotations = quotations?.length || 0;
  const newQuotations = quotations?.filter(q => q.status?.toLowerCase() === 'new').length || 0;
  const approvedQuotations = quotations?.filter(q => q.status?.toLowerCase() === 'approved').length || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className=" border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Quotation Management
                </h1>
                <p className="text-gray-600 mt-1">Create and manage customer quotations</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-blue-700">Total</div>
                    <div className="text-xl font-bold text-blue-900">{totalQuotations}</div>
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
                    <div className="text-sm font-medium text-green-700">Approved</div>
                    <div className="text-xl font-bold text-green-900">{approvedQuotations}</div>
                  </div>
                </div>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-yellow-700">Pending</div>
                    <div className="text-xl font-bold text-yellow-900">{newQuotations}</div>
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
            <CrmQuotationTable
              columns={cols}
              data={quotations || []}
              isLoading={isLoading}
              onAddItem={() => navigate("add")}
              addText="New Quotation"
            />
          </div>
        </div>
      </div>
    </div>
  );
}