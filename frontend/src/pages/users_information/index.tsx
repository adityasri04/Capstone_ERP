import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LabelItem from "@/components/labelItem";
import { Button } from "@/components/ui/button";

interface User {
     id: string;
     name: string;
     contact_number: string;
     address: string;
     email: string;
     role_name: string;
     location: string;
     date_added: string; 
     work_location: string;
}

export default function UserDetails() {
     const navigate = useNavigate();
     const { id } = useParams();
     const [user, setUser] = useState<User>();

     useEffect(() => {
          async function fetch() {
               try {
                    const response = await api.get(`/users/${id}`);
                    setUser(response.data.payload);
               } catch (error) {
                    console.error("Error fetching employee details:", error);
               }
          }
          fetch();
     }, [id]);

     
     if (!user) {
          return <div>Loading employee details...</div>;
     }
     return (
          <div className="p-8">
               <h1 className="text-2xl">Employee Information</h1>
               <div className="p-4">
                    <h1 className="text-2xl py-4 pt-2">General</h1>
                    <div className="grid grid-cols-4 gap-6">
                         <LabelItem label="ID">{user?.id}</LabelItem>
                         <LabelItem label="Name">{user?.name}</LabelItem>
                         <LabelItem label="Contact">{user?.contact_number}</LabelItem>
                         <LabelItem label="Email">{user?.email}</LabelItem>
                         <LabelItem label="Address" className="col-span-2">{user?.address}</LabelItem>
                         <LabelItem label="Role">{user?.role_name}</LabelItem>
                         <LabelItem label="Date Added">{user?.date_added}</LabelItem>
                         <LabelItem label="Location">{user?.work_location}</LabelItem>
                    </div>

                    <Button onClick={() => navigate(-1)} variant={"outline"} className="mt-8">
                         Back
                    </Button>
               </div>
          </div>
     );
}
