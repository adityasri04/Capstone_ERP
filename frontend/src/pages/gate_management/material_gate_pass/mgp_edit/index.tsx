import { useNavigate, useParams } from "react-router-dom";
import MaterialGatePassForm from "@/components/forms/gm_MGP_add";
import { useState, useEffect } from "react";
import { getMaterialGatePassById, updateMaterialGatePass } from "@/lib/api";
import { toast } from "sonner";

export default function EditMaterialGatePass() {
  const navigate = useNavigate();
  const { id } = useParams(); // route param: /edit/:id

  // ✅ Default values for edit
  const [defaultValues, setDefaultValues] = useState<any>({
    passId: "",
    passType: "",
    entryDate: "",
    entryTime: "",
    materialDescription: "",
    vehicleNo: "",
    vendorOrCustomerName: "",
    status: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMaterialGatePass() {
      if (!id) return;
      
      try {
        setLoading(true);
        console.log(`Fetching material gate pass with ID: ${id}`);
        
        const materialGatePass = await getMaterialGatePassById(id);
        console.log("Fetched material gate pass:", materialGatePass);
        
        if (materialGatePass) {
          // Format dates for HTML input fields
          const formatDate = (dateString: string) => {
            if (!dateString) return "";
            try {
              const date = new Date(dateString);
              return date.toISOString().slice(0, 10); // YYYY-MM-DD format
            } catch (error) {
              console.error("Error formatting date:", error);
              return "";
            }
          };

          const formatTime = (timeString: string) => {
            if (!timeString) return "";
            try {
              // If timeString is in HH:MM:SS format, extract HH:MM
              if (timeString.includes(":")) {
                return timeString.slice(0, 5); // HH:MM format
              }
              return timeString;
            } catch (error) {
              console.error("Error formatting time:", error);
              return "";
            }
          };

          setDefaultValues({
            passId: materialGatePass.pass_id || "",
            passType: materialGatePass.pass_type || "",
            entryDate: formatDate(materialGatePass.pass_date),
            entryTime: formatTime(materialGatePass.pass_time),
            materialDescription: materialGatePass.material_description || "",
            vehicleNo: materialGatePass.vehicle_no || "",
            vendorOrCustomerName: materialGatePass.vendor_customer_name || "",
            status: materialGatePass.status || "",
          });
        }
      } catch (error: any) {
        console.error("Error fetching material gate pass:", error);
        toast.error(error.response?.data?.message || "Failed to fetch material gate pass");
      } finally {
        setLoading(false);
      }
    }

    fetchMaterialGatePass();
  }, [id]);

  // ✅ Submit Handler
  async function handleSubmit(data: any) {
    if (!id) return;
    
    try {
      console.log("Updating material gate pass:", data);
      
      // Transform frontend data to backend format
      const materialGatePassData = {
        pass_id: data.passId,
        pass_type: data.passType,
        pass_date: data.entryDate,
        pass_time: data.entryTime,
        material_description: data.materialDescription,
        quantity: null, // Not in frontend form
        unit: null, // Not in frontend form
        vehicle_no: data.vehicleNo,
        vendor_customer_name: data.vendorOrCustomerName,
        vendor_customer_type: 'vendor', // Default value
        approved_by: null, // Not in frontend form
        status: data.status || 'open',
        remarks: null // Not in frontend form
      };
      
      const result = await updateMaterialGatePass(id, materialGatePassData);
      console.log("Material gate pass updated:", result);
      
      toast.success("Material gate pass updated successfully!");
      navigate(-1);
    } catch (error: any) {
      console.error("Error updating material gate pass:", error);
      toast.error(error.response?.data?.message || "Failed to update material gate pass");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-700">Edit Material Gate Pass</h1>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
            <div className="flex justify-center items-center h-64">
              <div className="text-lg text-gray-600">Loading material gate pass data...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-700">Edit Material Gate Pass</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
          <MaterialGatePassForm
            onSubmit={handleSubmit}
            defaultValues={defaultValues}
            onCancel={() => navigate(-1)}
          />
        </div>
      </div>
    </div>
  );
}
