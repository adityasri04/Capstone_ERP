// FILE: frontend/src/pages/contractors/new_contractor/edit/index.tsx

import { useQuery, useMutation, useQueryClient } from "react-query";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ContractorForm from "@/components/forms/contractor_registration";
import { getContractorById, updateContractor } from "@/lib/api";
import { useEffect, useState } from "react";
import { Contractor } from "@/types/contractor";

export default function EditNewContractor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const [sanitizedData, setSanitizedData] = useState<Contractor | null>(null);

  const { data: contractorData, isLoading: isFetching } = useQuery(
    ['contractors', id],
    () => getContractorById(id!),
    {
      enabled: !!id,
    }
  );

  useEffect(() => {
    if (contractorData) {
      const dataToSanitize = { ...contractorData };
      Object.keys(dataToSanitize).forEach(key => {
        if ((dataToSanitize as any)[key] === null) {
          (dataToSanitize as any)[key] = "";
        }
      });
      setSanitizedData(dataToSanitize);
    }
  }, [contractorData]);

  const updateMutation = useMutation({
    mutationFn: updateContractor,
    onSuccess: () => {
      toast.success("Contractor updated successfully!");
      queryClient.invalidateQueries(["contractors", "new"]);
      queryClient.invalidateQueries(['contractors', id]);
      navigate(`/contractor-management/new-contractor/information/${id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update contractor.");
    }
  });

  function handleSubmit(formData: any) {
    if (!id) return;
    updateMutation.mutate({ id, data: formData });
  }

  if (isFetching) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-orange-600 rounded-lg mx-auto flex items-center justify-center">
            <svg className="w-6 h-6 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-lg text-gray-600">Loading contractor data for editing...</p>
        </div>
      </div>
    );
  }

  if (!sanitizedData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-orange-600 rounded-lg mx-auto flex items-center justify-center">
            <svg className="w-6 h-6 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-lg text-gray-600">Preparing form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Contractor</h1>
              <p className="text-gray-600 mt-1">Update contractor information and details</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contractor Information</h2>
                <p className="text-gray-600 text-sm">Update the contractor details and business information</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <ContractorForm
              onSubmit={handleSubmit}
              defaultValues={sanitizedData}
              onCancel={() => navigate(-1)}
              isSubmitting={updateMutation.isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
