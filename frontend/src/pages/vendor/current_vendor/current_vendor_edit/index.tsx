import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import VendorRegistrationForm from "@/components/forms/vendor_registration";
import api from "@/lib/api";
import { Vendor } from "@/types/vendor";

// Represents the raw data from the API
interface ApiVendorData extends Vendor {
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

// Represents the data shape the form component expects
interface FormVendorData extends Vendor {
  bank_name?: string;
  account_no?: string;
  ifsc?: string;
}

export default function EditCurrentVendor() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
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

        const formattedData: FormVendorData = {
          ...apiData,
          account_no: apiData.bank_account_number,
          ifsc: apiData.ifsc_swift_code,
        };
        
        Object.keys(formattedData).forEach(key => {
          if ((formattedData as any)[key] === null) {
            (formattedData as any)[key] = "";
          }
        });
        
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
    if (!id) return;
    try {
      await api.patch(`/vendors/${id}`, data);
      toast.success("Vendor updated successfully!");
      // Navigate back to the current vendor info page
      navigate(`/vendor/current-vendor/information/${id}`);
    } catch (error) {
      console.error("Failed to update vendor:", error);
      toast.error("Failed to update vendor.");
    }
  }

  if (loading) {
    return <div className="p-8">Loading vendor data...</div>;
  }

  if (!vendorDataForForm) {
    return <div className="p-8">Could not load vendor data.</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit Vendor</h1>
      <div className="mt-8">
        <VendorRegistrationForm
          onSubmit={handleEditSubmit}
          defaultValues={vendorDataForForm}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
