import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function SGInwardARAdd() {
  const navigate = useNavigate();

  return (
    <PurchaseOrderInwardForm
      itemTypeId={2}
      itemTypeName="Standard Goods"
      redirectPath="/inventory-stock/standard-goods"
      onCancel={() => navigate(-1)}
    />
  );
}
