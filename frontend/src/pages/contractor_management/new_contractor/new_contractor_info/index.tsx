// FILE: frontend/src/pages/contractors/new_contractor/info/index.tsx

import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { CircleCheckBig, CirclePlus, Pencil } from "lucide-react";
import { useState, useEffect } from "react";

// import LabelItem from "@/components/labelItem";
import AddLicenceForm from "@/components/forms/licenceForm";
import { LicenceTable } from "@/components/tables/licenceTable";
import { licenceCols } from "./licenceCols";
import { getContractorById, approveContractor, createLicence, getLicences } from "@/lib/api";
import { Contractor } from "@/types/contractor";
import { Licence } from "@/types/licence";

// This interface represents the combined data object we expect from the backend
interface ContractorWithDetails extends Contractor {
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

export default function NewContractorInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // --- State Management using useState ---
  const [contractor, setContractor] = useState<ContractorWithDetails | null>(null);
  const [licences, setLicences] = useState<Licence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // --- Data Fetching using useEffect ---
  const fetchContractorData = async () => {
    if (!id) {
      setError("No ID provided in the URL.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const [contractorData, licencesData] = await Promise.all([
        getContractorById(id),
        getLicences(id, 'Contractor')
      ]);
      setContractor(contractorData);
      setLicences(licencesData);
      setError(null);
    } catch (err) {
      setError("Failed to fetch contractor data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractorData();
  }, [id]);

  // --- Event Handlers ---
  const handleApprove = async () => {
    if (!id) return;
    try {
      await approveContractor(id);
      toast.success("Contractor approved successfully!");
      navigate("/contractor-management/current-contractor");
    } catch (error) {
      toast.error("Failed to approve contractor.");
      console.error(error);
    }
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(`/contractor-management/new-contractor/edit/${id}`);
  };

  const handleSaveLicence = async (licenceData: any) => {
    if (!id) {
        toast.error("Cannot add licence: Contractor ID is missing.");
        return;
    }
    try {
        await createLicence(id, 'Contractor', licenceData);
        toast.success("Licence added successfully!");
        setShowForm(false);
        fetchContractorData(); // Refetch data to show the new licence
    } catch (error) {
        toast.error("Failed to add licence.");
        console.error(error);
    }
  };

  function onTableEdit(_id: string): void {
    throw new Error("Function not implemented.");
  }
  function onTableDelete(_id: string): void {
    throw new Error("Function not implemented.");
  }

  const cols = licenceCols(onTableEdit, onTableDelete);

  // --- Render Logic ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="text-lg text-gray-600">Loading contractor information...</p>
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
          <p className="text-lg text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!contractor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <svg className="w-12 h-12 text-gray-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <p className="text-lg text-gray-600">Contractor not found</p>
        </div>
      </div>
    );
  }

  const generalFields = [
    { label: "Contractor Name", value: contractor.contractor_name },
    { label: "Type", value: contractor.type_of_contractor },
    { label: "Work", value: contractor.work },
    { label: "Payment Terms", value: contractor.payment_terms || "-" },
    { label: "Rate", value: contractor.rate || "-" },
    { label: "Contract Number", value: contractor.contract_number || "-" },
    { label: "Start Date", value: contractor.contract_start_date || "-" },
    { label: "End Date", value: contractor.contract_end_date || "-" }
  ];

  const contactFields = [
    { label: "Contact Person", value: contractor.contact_person },
    { label: "Contact Number", value: contractor.contact_no },
    { label: "Email", value: contractor.email_id || "-" },
    { label: "Address", value: contractor.address }
  ];

  const bankFields = [
    { label: "Bank Name", value: contractor.bank_name || 'N/A' },
    { label: "Account Number", value: contractor.bank_account_number || 'N/A' },
    { label: "IFSC Code", value: contractor.ifsc_swift_code || 'N/A' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex justify-center items-center z-50">
          <AddLicenceForm
            onSave={handleSaveLicence}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Contractor Details</h1>
                <p className="text-gray-600 mt-1">Review and approve contractor information</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <CirclePlus className="w-4 h-4" />
                <span>Add Licence</span>
              </button>
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button 
                onClick={handleApprove}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <CircleCheckBig className="w-4 h-4" />
                <span>Approve Contractor</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Basic contractor details and contract information</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {generalFields.map(({ label, value }, index) => (
                <div className="space-y-2" key={index}>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {value || "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
                <p className="text-gray-600 text-sm">Communication details and address</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {contactFields.map(({ label, value }, index) => (
                <div className="space-y-2" key={index}>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {value || "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bank Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Bank Details</h2>
                <p className="text-gray-600 text-sm">Banking and payment information</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {bankFields.map(({ label, value }, index) => (
                <div className="space-y-2" key={index}>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {value || "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Licenses & Certificates Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Licenses & Certificates</h2>
                <p className="text-gray-600 text-sm">Professional certifications and permits</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <LicenceTable columns={cols as any} data={licences} />
          </div>
        </div>
      </div>
    </div>
  );
}
