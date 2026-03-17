import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import AddEnquiryForm from "@/components/forms/crm_enquiry_add";
import { createEnquiry } from "@/lib/api";

export default function AddEnquiry() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { mutate, isLoading } = useMutation({
        mutationFn: createEnquiry,
        onSuccess: () => {
            toast.success("Enquiry created successfully!");
            queryClient.invalidateQueries(["enquiry"]);
            navigate("/crm/enquiry");
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || "Failed to create enquiry.");
        }
    });

    const handleSubmit = (data: any) => {
        mutate(data);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Add New Enquiry
                            </h1>
                            <p className="text-gray-600 mt-1">Create a new customer enquiry record</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Enquiry Information</h2>
                                <p className="text-gray-600 text-sm">Fill in the customer details to create a new enquiry</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-8">
                        <AddEnquiryForm
                            onSubmit={handleSubmit}
                            isLoading={isLoading}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}