import LocationForm from "@/components/forms/location";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useQueryClient } from "react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function LocationEdit() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { id } = useParams();
  const [location, setLocation] = useState<Location | undefined>(undefined);
  const [managers, setManagers] = useState<{ id: string; name: string }[]>([]);


  useEffect(() => {
    async function fetch() {
      const location = (await api.get(`/locations/${id}`)).data;
      setLocation(location.payload);
    }
    fetch();
  }, [id]);

  useEffect(() => {
    async function fetchManagers() {
      try {
        const res = (await api.get("/users")).data;
        setManagers(res.payload || []);
      } catch (err) {
        toast("Failed to fetch managers. Please try again.");
      }
    }

    fetchManagers();
  }, []);

  const onSubmit = async (data: {
    id: string;
    name: string;
    address: string;
    city: string;
    state: string;
    country: string;
    postal_code: string;
    manager: string;
    yield: string;
    contact: string;
    email: string;
  }) => {
    try {
      await api.put("/locations/" + id, data);
      queryClient.invalidateQueries("locations");
      navigate("/my-organization/locations");
    } catch (err) {
      toast("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Beautiful Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Location
              </h1>
              <p className="text-gray-600 mt-1">Update location information and settings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Location Details</h2>
              <p className="text-sm text-gray-600">Fill in the information below to update the location</p>
            </div>
            
            <div className="p-8">
              <LocationForm
                defaultValues={location}
                onSubmit={onSubmit}
                managers={managers}
                onCancel={() => navigate(-1)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}