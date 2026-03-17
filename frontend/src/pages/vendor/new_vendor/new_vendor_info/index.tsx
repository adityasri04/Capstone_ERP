import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { CircleCheckBig, CirclePlus, Pencil } from "lucide-react";

import { NewVendorTable } from "@/components/tables/newVendorTable";
import { itemsCols } from "./itemsCols";
import { quotationCols } from "./quotationCols";
import api from "@/lib/api";
import { Vendor } from "@/types/vendor";
import AddLicenceForm from "@/components/forms/licenceForm";
import { LicenceTable } from "@/components/tables/licenceTable";
import { licenceCols } from "./licenceCols";
import { Quotation } from "@/types/quotations";
import { Item } from "@/types/vendor_items";
import { Licence } from "@/types/licence";

interface VendorWithBankDetails extends Vendor {
  company_pan: string;
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

export default function NewVendorInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [vendor, setVendor] = useState<VendorWithBankDetails | null>(null);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [licences, setLicences] = useState<Licence[]>([]); // 2. State for licences
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Function to fetch all data, can be reused
  const fetchVendorData = async () => {
    if (!id) {
      setError("No vendor ID provided in the URL.");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      // 3. Fetch all data in parallel, including licences
      const [vendorResponse, quotationsResponse, itemsResponse, licencesResponse] = await Promise.all([
        api.get<{ payload: VendorWithBankDetails }>(`/vendors/${id}`),
        api.get<{ payload: Quotation[] }>(`/vendors/${id}/quotations`),
        api.get<{ payload: Item[] }>(`/vendors/${id}/items`),
        api.get<{ payload: Licence[] }>(`/vendors/${id}/licences`),
      ]);
      
      const payload = vendorResponse.data.payload || ({} as VendorWithBankDetails);

      // Prefer contacts returned by the API; fallback to legacy contact_person fields if empty
      const apiContacts = Array.isArray((payload as any).contacts) ? (payload as any).contacts : [];
      const fallbackContacts = [
        {
          name: (payload as any).contact_person_1_name || "",
          email: (payload as any).contact_person_1_email || "",
          contact_number: (payload as any).contact_person_1_mobile || "",
          designation: "",
        },
        {
          name: (payload as any).contact_person_2_name || "",
          email: (payload as any).contact_person_2_email || "",
          contact_number: (payload as any).contact_person_2_mobile || "",
          designation: "",
        },
      ].filter(c => c.name || c.email || c.contact_number);

      setVendor({
        ...payload,
        contacts: apiContacts.length > 0 ? apiContacts : fallbackContacts,
      });
      setQuotations(quotationsResponse.data.payload);
      setItems(itemsResponse.data.payload);
      setLicences(licencesResponse.data.payload);
      setError(null);

    } catch (err) {
      setError("Failed to fetch vendor data.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorData();
  }, [id]);

  const handleApprove = async () => {
    if (!id) return;
    try {
      await api.patch(`/vendors/${id}/approve`);
      toast.success("Vendor has been approved!");
      navigate('/vendor/current-vendor');
    } catch (error) {
      console.error("Failed to approve vendor:", error);
      toast.error("Failed to approve vendor.");
    }
  };

  // 4. Implement the handler for the Edit button
  const handleEdit = () => {
    if (!id) return;
    // Navigate to a new route for editing the vendor.
    // You will need to create this route and its component.
    navigate(`/vendor/new-vendor/edit/${id}`);
  };

  // 5. Implement the onSave handler for the licence form
  const handleSaveLicence = async (licenceData: any) => {
    if (!id) {
      toast.error("Cannot save licence: Vendor ID is missing.");
      return;
    }
    try {
      await api.post(`/vendors/${id}/licences`, licenceData);
      toast.success("Licence saved successfully!");
      setShowForm(false);
      fetchVendorData(); // Refetch all data to update the licence table
    } catch (error) {
      console.error("Failed to save licence:", error);
      toast.error("Failed to save licence.");
    }
  };

  function onEdit(_id: string): void {
    throw new Error("Function not implemented.");
  }
  function onDelete(_id: string): void {
    throw new Error("Function not implemented.");
  }

  const cols1 = itemsCols(onEdit, onDelete);
  const cols2 = quotationCols(onEdit, onDelete);
  const cols3 = licenceCols(onEdit, onDelete);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-orange-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading vendor information...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
          </div>
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }
  if (!vendor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Vendor data could not be loaded</p>
        </div>
      </div>
    );
  }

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
                <h1 className="text-3xl font-bold text-gray-900">
                  Vendor Information
                </h1>
                <p className="text-gray-600 mt-1">View and manage pending vendor details</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setShowForm(true)}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <CirclePlus size={16} />
                <span>Add Licence</span>
              </button>
              <button 
                onClick={handleEdit} 
                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <Pencil size={16} />
                <span>Edit</span>
              </button>
              <button 
                onClick={handleApprove}
                className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <CircleCheckBig size={16} />
                <span>Approve Supplier</span>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Company and address details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Company Name</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.name_of_company || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Address</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.address1 || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">City</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.city || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">State</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.state || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">GST No.</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                  {vendor.gst_no || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Company PAN</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono uppercase">
                  {vendor.company_pan || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">MSME No.</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                  {vendor.msme_no || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
                <p className="text-gray-600 text-sm">Primary and contact details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="space-y-6">
              {/* Primary Email */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">Primary Email</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {vendor.email || "-"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">WhatsApp Number</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                    {vendor.whatsapp_number || "-"}
                  </p>
                </div>
              </div>
              
              {/* Dynamic Contacts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Contact Persons</h3>
                {vendor.contacts && vendor.contacts.length > 0 ? (
                  vendor.contacts.map((contact, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6 space-y-4 bg-gray-50">
                      <div className="flex items-center gap-2 mb-4">
                        <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        <h4 className="text-md font-semibold text-gray-800">Contact Person {index + 1}</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Name</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.name || "-"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Email</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.email || "-"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Contact Number</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border font-mono">
                            {contact.contact_number || "-"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Designation</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.designation || "-"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No contact persons added
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Bank Details</h2>
                <p className="text-gray-600 text-sm">Banking and payment information</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Bank Name</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.bank_name || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Account No.</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                  {vendor.bank_account_number || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">IFSC Code</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono uppercase">
                  {vendor.ifsc_swift_code || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* About Vendor Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">About Vendor</h2>
                <p className="text-gray-600 text-sm">Rating and compliance information</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Rating</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.rating?.toString() || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Reason for Rating</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.reason_for_rating || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Blacklisted</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.blacklist || "No"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Reason for Blacklisting</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {vendor.reason_for_blacklisting || "N/A"}
                </p>
              </div>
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
                <p className="text-gray-600 text-sm">Legal documentation and certifications</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <LicenceTable columns={cols3 as any} data={licences} />
          </div>
        </div>

        {/* Items Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Items</h2>
                <p className="text-gray-600 text-sm">Vendor product catalog</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <NewVendorTable
              columns={cols1 as any}
              data={items}
              onAddItem={() => navigate("add-items")}
            />
          </div>
        </div>

        {/* Quotations Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Quotations</h2>
                <p className="text-gray-600 text-sm">Price quotes and proposals</p>
              </div>
            </div>
          </div>
          <div className="p-6">
            <NewVendorTable
              columns={cols2 as any}
              data={quotations}
              onAddItem={() => navigate("add-quotation")}
            />
          </div>
        </div>

        {/* Back Button */}
        <div className="flex justify-start">
          <button 
            onClick={() => navigate(-1)} 
            className="px-6 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-all duration-200 flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back</span>
          </button>
        </div>
      </div>
    </div>
  );
}
