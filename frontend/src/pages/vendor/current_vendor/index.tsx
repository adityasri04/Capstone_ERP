import { CurrentVendorTable } from "@/components/tables/currentVendorTable";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { Vendor as VendorType } from "@/types/vendor";
import { deleteVendor, getVendors } from "@/lib/api"; // Use the specific function from your api lib
import { toast } from "sonner";


export default function CurrentVendor() {
  const navigate = useNavigate();
  const [data, setData] = useState<VendorType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNewVendors = async () => {
    try {
      setLoading(true);
      const vendorsData = await getVendors('Approved');
      if (Array.isArray(vendorsData)) {
        setData(vendorsData);
      } else {
        console.error("API did not return an array:", vendorsData);
        setData([]);
      }
    } catch (error) {
      console.error("Failed to fetch new vendors:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNewVendors();
  }, []);

  const handleRowClick = (vendor: VendorType) => {
    if (vendor && vendor.vendor_id) {
      navigate(`/vendor/current-vendor/information/${vendor.vendor_id}`);
    } else {
      console.error("Navigation failed: Vendor or vendor_id is missing.", vendor);
      toast.error("Could not open vendor details: ID is missing.");
    }
  };
const onEdit = (id: string) => navigate(`/vendor/current-vendor/edit/${id}`);
  const onDelete = async (id: string) => {
      // A custom modal is better than window.confirm for a polished UX
      if (!window.confirm("Are you sure you want to delete this vendor?")) {
        return;
      }
      try {
        await deleteVendor(id); // Use the specific deleteVendor function
        toast.success("Vendor deleted successfully");
        fetchNewVendors(); // Call the correct function to refresh the table
      } catch (error) {
        console.error("Failed to delete vendor:", error)
        toast.error("Failed to delete vendor");
      }
    };
  const cols = columns(onEdit, onDelete);

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Current Vendors
                </h1>
                <p className="text-gray-600 mt-1">Approved vendor management and oversight</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-blue-700">Total Vendors</div>
                    <div className="text-xl font-bold text-blue-900">{data.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-green-700">Active Status</div>
                    <div className="text-xl font-bold text-green-900">Approved</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          
          
          <div className="p-6">
            <CurrentVendorTable 
             columns={cols}
             data={data} 
            //  onAddItem={() => navigate("add")} 
             onRowClick={handleRowClick} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

