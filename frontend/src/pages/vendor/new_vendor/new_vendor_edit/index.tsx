// frontend/src/pages/vendor/new_vendor/edit/index.tsx

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import VendorRegistrationForm from "@/components/forms/vendor_registration";
import api from "@/lib/api";
import { Vendor, Contact } from "@/types/vendor";

// This type represents the raw data from the API
interface ApiVendorData extends Vendor {
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

// This type represents the data shape the form component expects
interface FormVendorData extends Vendor {
  bank_name?: string;
  account_no?: string;
  ifsc?: string;
  contacts: Contact[];
}

export default function EditNewVendor() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  // This state will hold the data formatted for the form
  const [vendorDataForForm, setVendorDataForForm] = useState<FormVendorData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      toast.error("No vendor ID provided.");
      setLoading(false);
      return;
    }

    const fetchVendor = async () => {
      try {
        const response = await api.get<{ payload: ApiVendorData }>(`/vendors/${id}`);
        const apiData = response.data.payload;

        // Transform the API data to match the form's expected field names.
        const fallbackContacts = [
          {
            name: apiData.contact_person_1_name || "",
            email: apiData.contact_person_1_email || "",
            contact_number: apiData.contact_person_1_mobile || "",
            designation: ""
          },
          {
            name: apiData.contact_person_2_name || "",
            email: apiData.contact_person_2_email || "",
            contact_number: apiData.contact_person_2_mobile || "",
            designation: ""
          }
        ].filter(c => c.name || c.email || c.contact_number);

        const formattedData: FormVendorData = {
          ...apiData,
          account_no: apiData.bank_account_number, // Map bank_account_number -> account_no
          ifsc: apiData.ifsc_swift_code,         // Map ifsc_swift_code -> ifsc
          // Prefer contacts from API payload if present, else fallback to legacy fields
          contacts: Array.isArray((apiData as any).contacts) && (apiData as any).contacts.length > 0
            ? (apiData as any).contacts
            : fallbackContacts,
        };

        // --- THIS IS THE FIX ---
        // Iterate over the formatted data and replace any `null` values with empty strings.
        // This prevents the "uncontrolled to controlled" input warning in React.
        Object.keys(formattedData).forEach(key => {
          if ((formattedData as any)[key] === null) {
            (formattedData as any)[key] = "";
          }
        });
        
        // Ensure contacts array is properly formatted
        if (formattedData.contacts && formattedData.contacts.length > 0) {
          formattedData.contacts = formattedData.contacts.map(contact => ({
            name: contact.name || "",
            email: contact.email || "",
            contact_number: contact.contact_number || "",
            designation: contact.designation || "",
          }));
        }
        
        setVendorDataForForm(formattedData);

      } catch (error) {
        console.error("Failed to fetch vendor data:", error);
        toast.error("Failed to load vendor data for editing.");
      } finally {
        setLoading(false);
      }
    };

    fetchVendor();
  }, [id]);

  async function handleEditSubmit(data: any) {
    // This log will appear in your browser's developer console if the function is called.
    console.log("Submit button clicked. Form data:", data);

    if (!id) return;
    try {
      // The 'data' from the form is already in the correct format for submission
      // Just need to map field names for bank details
      const contacts = Array.isArray(data.contacts) ? data.contacts : [];
      const contact1 = contacts[0] || {};
      const contact2 = contacts[1] || {};

      const submissionData = {
        ...data,
        bank_account_number: data.account_no,
        ifsc_swift_code: data.ifsc,
        contact_person_1_name: contact1.name || null,
        contact_person_1_mobile: contact1.contact_number || null,
        contact_person_1_email: contact1.email || null,
        contact_person_2_name: contact2.name || null,
        contact_person_2_mobile: contact2.contact_number || null,
        contact_person_2_email: contact2.email || null,
        contacts, // keep full list for vendor_contacts table
      };
      
      await api.patch(`/vendors/${id}`, submissionData);
      toast.success("Vendor updated successfully!");
      // Navigate back to the info page to see the changes
      navigate(`/vendor/new-vendor/information/${id}`);
    } catch (error) {
      console.error("Failed to update vendor:", error);
      toast.error("Failed to update vendor.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-orange-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading vendor data...</p>
        </div>
      </div>
    );
  }

  if (!vendorDataForForm) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-gray-900 font-semibold text-lg">Could not load vendor data</p>
          <p className="text-gray-600 text-sm mt-1">Please try again or contact support</p>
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
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Vendor
              </h1>
              <p className="text-gray-600 mt-1">Update vendor information and details</p>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Vendor Information</h2>
                <p className="text-gray-600 text-sm">Update the details for the vendor</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <VendorRegistrationForm
              onSubmit={handleEditSubmit}
              defaultValues={vendorDataForForm} // Pass the correctly formatted data
              onCancel={() => navigate(-1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}