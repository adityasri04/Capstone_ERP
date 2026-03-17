import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import WorkorderGRNAdd from "@/components/forms/workorder_grn_add";
import { getWorkorderItems, closeWorkorder } from "@/lib/api";

export default function WorkorderGRNPage() {
  const { woId } = useParams<{ woId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Fetch workorder items
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["work-order-items", woId],
    queryFn: () => getWorkorderItems(woId!),
    enabled: !!woId,
  });

  // Close work order mutation
  const closeMutation = useMutation({
    mutationFn: ({ id, grnData }: { id: string; grnData: any }) => closeWorkorder(id, grnData),
    onSuccess: () => {
      queryClient.invalidateQueries("work-orders");
      queryClient.invalidateQueries(["work-order", woId]);
      queryClient.invalidateQueries(["work-order-items", woId]);
      toast.success("Work order closed and GRN created successfully! Redirecting...");
      setTimeout(() => {
        navigate("/planning/workorder");
      }, 1500);
    },
    onError: (error: any) => {
      console.error("Error closing work order:", error);
      toast.error("Failed to close work order");
    },
  });

  const handleClose = () => {
    navigate(`/planning/workorder/information/${woId}`);
  };

  const handleGRNSubmit = (grnData: any) => {
    if (!woId) return;
    closeMutation.mutate({ id: woId, grnData });
  };

  return (
    <div className="p-8">
      {isLoading ? (
        <div>Loading workorder items...</div>
      ) : (
        <WorkorderGRNAdd 
          workorderId={woId || ""} 
          items={items} 
          onClose={handleClose}
          onSubmit={handleGRNSubmit}
        />
      )}
    </div>
  );
}
