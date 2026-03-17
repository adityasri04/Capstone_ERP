import { useParams, useNavigate } from "react-router-dom";
import GRNAdd from "@/components/forms/grn_add";

export default function GRNPage() {
  const { poId } = useParams<{ poId: string }>();
  const navigate = useNavigate();

  const handleClose = () => {
    navigate(`/purchase-order/information/${poId}`);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Create GRN for Purchase Order {poId}</h1>
      <GRNAdd purchaseOrderId={poId || ""} onClose={handleClose} items={[]} supplierName={""} transporterName={""} />
    </div>
  );
}