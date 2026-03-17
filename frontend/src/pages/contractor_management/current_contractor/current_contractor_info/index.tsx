import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil } from "lucide-react";
import { CurrentContractorTable } from "@/components/tables/currentCotractorTable";
import { LicenceTable } from "@/components/tables/licenceTable";
import { licenceCols } from "./licenceCols";
import { Columns } from "./columns";
import { Contractor, ContractorHistory } from "@/types/contractor";
import { Licence } from "@/types/licence";
import { getContractorById, getLicences, getContractorHistory } from "@/lib/api";

interface ContractorWithDetails extends Contractor {
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

export default function CurrentContractorInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [contractor, setContractor] = useState<ContractorWithDetails | null>(null);
  const [licences, setLicences] = useState<Licence[]>([]);
  const [history, setHistory] = useState<ContractorHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setError("No contractor ID provided in the URL.");
      return;
    }

    const fetchAllData = async () => {
      try {
        setLoading(true);
        const [contractorData, licencesData, historyData] = await Promise.all([
          getContractorById(id),
          getLicences(id, 'Contractor'),
          getContractorHistory(id),
        ]);
        
        setContractor(contractorData);
        setLicences(licencesData);
        setHistory(historyData);
        setError(null);

      } catch (err) {
        setError("Failed to fetch contractor data.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  const handleEdit = () => {
    if (!id) return;
    navigate(`/contractor-management/current-contractor/edit/${id}`);
  };

  function onEdit(_id: string): void {
    throw new Error("Function not implemented.");
  }
  function onDelete(_id: string): void {
    throw new Error("Function not implemented.");
  }

  const cols1 = licenceCols(onEdit, onDelete);
  const cols2 = Columns(onEdit, onDelete);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Current Contractor Details</h1>
                <p className="text-gray-600 mt-1">View and manage contractor information</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Download Report</span>
              </button>
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <Pencil className="w-4 h-4" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with cards similar to customer info page */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-green-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Basic details about the contractor</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <span className="text-gray-700 text-sm font-medium">Contractor Name</span>
                <p className="text-gray-900">{contractor.contractor_name}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Type</span>
                <p className="text-gray-900">{contractor.type_of_contractor}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Work</span>
                <p className="text-gray-900">{contractor.work}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Payment Terms</span>
                <p className="text-gray-900">{contractor.payment_terms || "-"}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Rate</span>
                <p className="text-gray-900">{contractor.rate || "-"}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Contract Number</span>
                <p className="text-gray-900">{contractor.contract_number || "-"}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Start Date</span>
                <p className="text-gray-900">{contractor.contract_start_date || "-"}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">End Date</span>
                <p className="text-gray-900">{contractor.contract_end_date || "-"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-green-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
                <p className="text-gray-600 text-sm">How to reach the contractor</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <span className="text-gray-700 text-sm font-medium">Contact Person</span>
                <p className="text-gray-900">{contractor.contact_person}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Contact Number</span>
                <p className="text-gray-900">{contractor.contact_no}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Email</span>
                <p className="text-gray-900">{contractor.email_id || "-"}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Address</span>
                <p className="text-gray-900">{contractor.address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-green-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Bank Details</h2>
                <p className="text-gray-600 text-sm">Banking information for payments</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <span className="text-gray-700 text-sm font-medium">Bank Name</span>
                <p className="text-gray-900">{contractor.bank_name || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">Account Number</span>
                <p className="text-gray-900">{contractor.bank_account_number || 'N/A'}</p>
              </div>
              <div>
                <span className="text-gray-700 text-sm font-medium">IFSC Code</span>
                <p className="text-gray-900">{contractor.ifsc_swift_code || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Licenses & Certificates Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-green-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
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
            <LicenceTable columns={cols1 as any} data={licences} />
          </div>
        </div>
        
        {/* Contractor History Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-green-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contractor History</h2>
                <p className="text-gray-600 text-sm">Past projects and work records</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <CurrentContractorTable<ContractorHistory, any>
              columns={cols2 as any}
              data={history}
              onAddItem={() => navigate("add-contractor-history")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
