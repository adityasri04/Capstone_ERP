import { useQuery, useMutation, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { CrmEnquiryTable } from "@/components/tables/crmEnquiryTable";
import { columns } from "./columns";
import { Enquiry } from "@/types/crm_enquiry";
import { getAllEnquiry, deleteEnquiry } from "@/lib/api";

export default function EnquiryMain() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch data from the backend using react-query
  const { data: enquiries, isLoading, isError } = useQuery<Enquiry[]>({
    queryKey: ["enquiry"],
    queryFn: getAllEnquiry,
  });

  // Setup mutation for deleting an enquiry
  const deleteMutation = useMutation({
    mutationFn: deleteEnquiry,
    onSuccess: () => {
      toast.success("Enquiry deleted successfully.");
      queryClient.invalidateQueries(["enquiry"]);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to delete enquiry.");
    },
  });

  const handleEdit = (id: string) => {
    navigate(`/crm/enquiry/edit/${id}`);
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this enquiry? This action cannot be undone.")) {
      deleteMutation.mutate(id);
    }
  };

  const cols = columns(handleEdit, handleDelete);

  // Calculate stats
  const newEnquiries = enquiries?.filter(e => e.enquiry_status?.toLowerCase() === 'new').length || 0;
  const contactedEnquiries = enquiries?.filter(e => e.enquiry_status?.toLowerCase() === 'contacted').length || 0;
  const closedEnquiries = enquiries?.filter(e => e.enquiry_status?.toLowerCase() === 'closed').length || 0;

  if (isError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium text-lg">Failed to load enquiries</p>
          <p className="text-gray-500 mt-2">Please try again later</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className=" rounded-lg px-4 py-2 border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 ">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Enquiry Management
                </h1>
                <p className="text-gray-600 mt-1">Track and manage customer enquiries</p>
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
                    <div className="text-sm font-medium text-blue-700">Total Enquiries</div>
                    <div className="text-xl font-bold text-blue-900">{enquiries?.length || 0}</div>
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
                    <div className="text-sm font-medium text-green-700">New</div>
                    <div className="text-xl font-bold text-green-900">{newEnquiries}</div>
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
                    <div className="text-sm font-medium text-yellow-700">Contacted</div>
                    <div className="text-xl font-bold text-yellow-900">{contactedEnquiries}</div>
                  </div>
                </div>
              </div>

              <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-red-700">Closed</div>
                    <div className="text-xl font-bold text-red-900">{closedEnquiries}</div>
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
            <CrmEnquiryTable
              columns={cols}
              data={enquiries || []}
              isLoading={isLoading}
              onAddItem={() => navigate("add")}
              addText="New Enquiry"
            />
          </div>
        </div>
      </div>
    </div>
  );
}