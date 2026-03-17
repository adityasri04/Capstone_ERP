import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getWorkorderWithDetails, closeWorkorder } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Edit, CheckCircle } from "lucide-react";

export default function ViewWorkorder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  // Fetch work order details
  const { data: workOrderDetails, isLoading } = useQuery({
    queryKey: ["work-order-details", id],
    queryFn: () => getWorkorderWithDetails(id!),
    enabled: !!id,
    onError: () => {
      toast.error("Failed to load work order details");
      navigate("/planning/workorder");
    },
  });

  // Close work order mutation
  const closeMutation = useMutation({
    mutationFn: ({ id, grnData }: { id: string; grnData: any }) => closeWorkorder(id, grnData),
    onSuccess: () => {
      queryClient.invalidateQueries("work-orders");
      queryClient.invalidateQueries(["work-order-details", id]);
      queryClient.invalidateQueries(["work-order", id]);
      toast.success("Work order closed and GRN created successfully! Redirecting...");
      // Auto-refresh: Navigate back to work orders list after 1.5 seconds
      setTimeout(() => {
        navigate("/planning/workorder");
      }, 1500);
    },
    onError: (error: any) => {
      console.error("Error closing work order:", error);
      toast.error("Failed to close work order");
    },
  });

  const handleCloseWorkOrder = async () => {
    if (!id) return;
    
    const grnNumber = prompt("Enter GRN Number:");
    const receivedBy = prompt("Enter Received By:");
    const remarks = prompt("Enter Remarks (optional):");

    if (!grnNumber || !receivedBy) {
      toast.error("GRN Number and Received By are required");
      return;
    }

    const grnData = {
      grn_number: grnNumber,
      grn_date: new Date().toISOString().split('T')[0],
      received_by: receivedBy,
      remarks: remarks || "",
    };

    closeMutation.mutate({ id, grnData });
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => navigate("/planning/workorder")}>
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <h1 className="text-3xl">View Workorder</h1>
        </div>
        <hr className="my-4" />
        <div className="mt-8 text-center">
          <div className="text-lg">Loading work order details...</div>
        </div>
      </div>
    );
  }

  if (!workOrderDetails) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => navigate("/planning/workorder")}>
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <h1 className="text-3xl">View Workorder</h1>
        </div>
        <hr className="my-4" />
        <div className="mt-8 text-center text-red-500">
          <div className="text-lg">Work order not found</div>
        </div>
      </div>
    );
  }

  const { workOrder, items, grn } = workOrderDetails;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => navigate("/planning/workorder")}>
            <ArrowLeft size={16} className="mr-2" />
            Back
          </Button>
          <h1 className="text-3xl">View Workorder</h1>
          <Badge variant={workOrder.status === 'Open' ? 'default' : 'secondary'}>
            {workOrder.status}
          </Badge>
        </div>
        
        <div className="flex gap-2">
          {workOrder.status === 'Open' && (
            <Button 
              onClick={handleCloseWorkOrder} 
              disabled={closeMutation.isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle size={16} className="mr-2" />
              {closeMutation.isLoading ? "Closing..." : "Close Work Order"}
            </Button>
          )}
          <Button 
            onClick={() => navigate(`/planning/workorder/edit/${id}`)}
            variant="outline"
          >
            <Edit size={16} className="mr-2" />
            Edit
          </Button>
        </div>
      </div>
      
      <hr className="my-4" />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Work Order Details */}
        <Card>
          <CardHeader>
            <CardTitle>Work Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">WO Number</label>
                <p className="text-sm">{workOrder.wo_number}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">WO Date</label>
                <p className="text-sm">{workOrder.wo_date}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Contractor Name</label>
                <p className="text-sm">{workOrder.contractor_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-sm">{workOrder.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">GSTIN</label>
                <p className="text-sm">{workOrder.gstin}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Sales Order Number</label>
                <p className="text-sm">{workOrder.sales_order_number}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Start Date</label>
                <p className="text-sm">{workOrder.start_date}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">End Date</label>
                <p className="text-sm">{workOrder.end_date}</p>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <label className="text-sm font-medium text-gray-500">Address</label>
              <p className="text-sm">{workOrder.address}</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Price Basis</label>
                <p className="text-sm">{workOrder.price_basis}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Transportation</label>
                <p className="text-sm">{workOrder.transportation}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shipping Details */}
        <Card>
          <CardHeader>
            <CardTitle>Shipping Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Name</label>
              <p className="text-sm">{workOrder.shipping_name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Address</label>
              <p className="text-sm">{workOrder.shipping_address}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Contact No</label>
              <p className="text-sm">{workOrder.shipping_contact_no}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <p className="text-sm">{workOrder.shipping_email}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Work Order Items */}
      {items && items.length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Work Order Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Stage</th>
                    <th className="text-left p-2">Product Name</th>
                    <th className="text-left p-2">UOM</th>
                    <th className="text-left p-2">Price per UOM</th>
                    <th className="text-left p-2">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item: any, index: number) => (
                    <tr key={index} className="border-b">
                      <td className="p-2">{item.stage}</td>
                      <td className="p-2">{item.product_name}</td>
                      <td className="p-2">{item.uom}</td>
                      <td className="p-2">₹{item.price_per_uom}</td>
                      <td className="p-2">₹{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* GRN Details */}
      {grn && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>GRN Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-500">GRN Number</label>
                <p className="text-sm">{grn.grn_number}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">GRN Date</label>
                <p className="text-sm">{grn.grn_date}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Received By</label>
                <p className="text-sm">{grn.received_by}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Remarks</label>
                <p className="text-sm">{grn.remarks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
