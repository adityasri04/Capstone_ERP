import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import LabelItem from "@/components/labelItem";

export default function LocationDetails() {
     const { id } = useParams();
     const [location, setLocation] = useState<Location>();

     useEffect(() => {
          async function fetchLocation() {
               try {
                    const response = await api.get(`/locations/${id}`);
                    setLocation(response.data.payload);
               } catch (error) {
                    console.error("Error fetching location details:", error);
               }
          }
          fetchLocation();
     }, [id]);

     if (!location) {
          return <div className="p-8 text-2xl">Loading location details...</div>;
     }

     return (
          <div className="min-h-screen bg-gray-50 p-8">
               <div className="max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="mb-6">
                         <h1 className="text-3xl font-semibold text-black">Location Information</h1>
                         <p className="text-gray-600 mt-1">Location ID: {location?.id}</p>
                    </div>

                    {/* General Information Card */}
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 mb-6">
                         <h2 className="text-xl font-semibold text-black mb-4 pb-2 border-b border-gray-200">General Information</h2>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                              <LabelItem label="Name">{location?.name}</LabelItem>
                              <LabelItem label="Manager">{location?.manager}</LabelItem>
                              <LabelItem label="Contact">{location?.contact}</LabelItem>
                              <LabelItem label="Email">{location?.email}</LabelItem>
                         </div>
                    </div>

                    {/* Address Information Card */}
                    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
                         <h2 className="text-xl font-semibold text-black mb-4 pb-2 border-b border-gray-200">Address Details</h2>
                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                              <div className="col-span-full">
                                   <LabelItem label="Company Address">{location?.address}</LabelItem>
                              </div>
                              <LabelItem label="City">{location?.city}</LabelItem>
                              <LabelItem label="State">{location?.state}</LabelItem>
                              <LabelItem label="Country">{location?.country}</LabelItem>
                              <LabelItem label="Postal Code">{location?.postal_code}</LabelItem>
                         </div>
                    </div>
               </div>
          </div>
     );
}
