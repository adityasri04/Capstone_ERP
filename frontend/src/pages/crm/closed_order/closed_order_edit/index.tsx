import { BaseSyntheticEvent, useEffect, useState } from "react";
import CRMAddClosedOrderForm from "@/components/forms/crm_closedorder";
import { useNavigate, useParams } from "react-router-dom";
import { getClosedOrderById, updateSalesOrder } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Edit3, Loader2 } from "lucide-react";

export default function CRMClosedOrderEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [defaults, setDefaults] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const row = await getClosedOrderById(id);
        if (row) {
          const formDefaults = {
            customer_name: row.customer_name || "",
            proposed_delivery_date: row.proposed_delivery_date || "",
            delivery_challan: row.delivery_challan || "",
            payment_method: row.payment_method || "",
            delivery_by: row.delivery_by || "",
            date: row.date || "",
            address: row.address || "",
            price_basis: row.price_basis || "",
            delivery_schedule: row.delivery_schedule || "",
            payment_terms: row.payment_terms || "",
            transportation: row.transportation || "",
            warranty_period: row.warranty_period || "",
          };
          setDefaults(formDefaults);
        }
      } catch (err: any) {
        console.error("Error fetching closed order:", err);
        toast.error(err?.response?.data?.message || "Failed to load closed order");
        navigate("/crm/closed-order");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, navigate]);

  async function handleSubmit(
    data: any,
    _event?: BaseSyntheticEvent<object, any, any> | undefined,
  ) {
    try {
      if (!id) return null;
      setIsSubmitting(true);
      await updateSalesOrder(id, data);
      toast.success("Closed order updated successfully");
      navigate("/crm/closed-order");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Update failed");
    } finally {
      setIsSubmitting(false);
    }
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate("/crm/closed-order")}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-green-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Closed Order...</h1>
              </div>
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
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate("/crm/closed-order")}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <Edit3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Edit Closed Order</h1>
              <p className="text-gray-600 mt-1">Update closed order details - Order #{id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8">
              <CRMAddClosedOrderForm 
                onSubmit={handleSubmit} 
                defaultValues={defaults}
                isLoading={isSubmitting}
                submitText="Save Changes"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}