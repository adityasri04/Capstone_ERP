import VendorRegistrationForm from "@/components/forms/vendor_registration";
import  api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner"; // Assuming you use a toast library

export default function AddNewVendor() {
    const navigate = useNavigate();

    // MODIFIED: Implement the submit handler
    async function handleSubmit(data: any) {
        try {
            const contacts = Array.isArray(data.contacts) ? data.contacts : [];
            const contact1 = contacts[0] || {};
            const contact2 = contacts[1] || {};

            const payload = {
                ...data,
                contact_person_1_name: contact1.name || null,
                contact_person_1_mobile: contact1.contact_number || null,
                contact_person_1_email: contact1.email || null,
                contact_person_2_name: contact2.name || null,
                contact_person_2_mobile: contact2.contact_number || null,
                contact_person_2_email: contact2.email || null,
                contacts, // keep full list for vendor_contacts table
            };

            await api.post('/vendors', payload);
            toast.success("Vendor registered successfully!");
            navigate('/vendor/new-vendor'); // Navigate back to the new vendors list
        } catch (error) {
            console.error("Failed to create vendor:", error);
            toast.error("Failed to register vendor.");
        }
    }

    return(
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Add New Vendor
                            </h1>
                            <p className="text-gray-600 mt-1">Register a new vendor for approval and management</p>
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
                                <p className="text-gray-600 text-sm">Fill in the details for the new vendor registration</p>
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-8">
                        <VendorRegistrationForm
                          onSubmit={handleSubmit}
                          onCancel={() => navigate(-1)}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}