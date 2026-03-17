import LocationForm from "@/components/forms/location";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function LocationAdd() {
  const navigate = useNavigate();
  const [managers, setManagers] = useState<{ id: string; name: string }[]>([]);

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
  }) => {
    try {
      await api.post("/locations", data);
      navigate("/my-organization/locations");
    } catch (err) {
      toast("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Location</h1>
      <hr className="my-4" />

      <LocationForm
        onSubmit={onSubmit}
        onCancel={() => navigate(-1)}
        managers={managers}
      />
    </div>
  );
}
