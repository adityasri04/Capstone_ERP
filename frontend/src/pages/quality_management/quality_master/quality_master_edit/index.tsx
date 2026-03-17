import { useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { getQualityMasterById, updateQualityMaster } from "@/lib/api";
import AddQualityMasterForm from "@/components/forms/quality_master_add";
import { Button } from "@/components/ui/button";

export default function EditQualityMaster() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch quality master data
    const { data: quality, isLoading, error } = useQuery(
        ["quality-master", id],
        () => getQualityMasterById(id as string),
        {
            enabled: !!id,
            onError: (err: any) => {
                toast.error(`Failed to fetch quality data: ${err?.message || 'Unknown error'}`);
            }
        }
    );

    // Update quality master mutation
    const updateMutation = useMutation({
        mutationFn: (data: any) => updateQualityMaster(Number(id), data),
        onSuccess: () => {
            toast.success("Quality master updated successfully");
            queryClient.invalidateQueries(["quality-master"]);
            navigate("/quality-management/quality-master");
        },
        onError: (error: any) => {
            console.error("Error updating quality master:", error);
            toast.error(`Failed to update quality master: ${error?.message || 'Unknown error'}`);
            setIsSubmitting(false);
        }
    });

    // Transform quality data to form format
    const transformToFormData = (quality: any) => {
        if (!quality) return undefined;

        return {
            selectedItem: {
                item_id: quality.item_master_id,
                item_name: quality.item_name,
                item_code: quality.item_code,
                hsn_code: quality.hsn_code,
                model_no: quality.model_no,
                specification: quality.specification
            },
            parameters: quality.parameters?.map((param: any) => ({
                id: param.id,
                name: param.parameter,
                value: param.value || ""
            })) || []
        };
    };

    // Prepare default values when quality data is loaded
    const formDefaultValues = transformToFormData(quality);

    const handleSubmit = (data: any) => {
        setIsSubmitting(true);

        // Validate that we have parameters
        if (!data.parameters || !data.parameters.length) {
            toast.error("At least one parameter is required");
            setIsSubmitting(false);
            return;
        }

        // Transform form data to API format
        const updateData = {
            parameters: data.parameters.map((param: any) => ({
                id: param.id, // Will be undefined for new parameters
                parameter: param.name,
                value: param.value || null
            }))
        };

        updateMutation.mutate(updateData);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center justify-center space-x-3">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                            <h1 className="text-2xl font-semibold text-gray-700">Loading Quality Parameters...</h1>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !quality) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-semibold text-red-600">Failed to Load Quality Data</h1>
                                <p className="text-gray-600 mt-1">Unable to fetch quality master information</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8">
                    <div className="max-w-3xl mx-auto">
                        <div className="bg-red-50 border border-red-200 rounded-xl p-8 shadow-lg">
                            <p className="text-red-700 mb-6 text-center">An error occurred while loading the quality master data.</p>
                            <div className="flex gap-4 justify-center">
                                <Button 
                                    onClick={() => navigate(-1)}
                                    variant="outline"
                                    className="shadow-sm"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                    </svg>
                                    Go Back
                                </Button>
                                <Button 
                                    onClick={() => queryClient.invalidateQueries(["quality-master", id])}
                                    variant="default"
                                    className="bg-blue-600 hover:bg-blue-700 shadow-sm"
                                >
                                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    Retry
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            {/* Beautiful Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-700">
                                Edit Quality Parameters
                            </h1>
                            <p className="text-gray-600 mt-1">Update quality standards and parameters for {quality?.item_name}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Form Content */}
            <div className="p-8">
                <div className="max-w-5xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-4 border-b border-gray-200">
                            <h2 className="text-lg font-semibold text-gray-700">Quality Parameter Details</h2>
                            <p className="text-sm text-gray-600">Modify the quality parameters and standards below</p>
                        </div>
                        
                        <div className="p-8">
                            <AddQualityMasterForm
                                onSubmit={handleSubmit}
                                defaultValues={formDefaultValues}
                                onCancel={() => navigate(-1)}
                                isSubmitting={isSubmitting}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}