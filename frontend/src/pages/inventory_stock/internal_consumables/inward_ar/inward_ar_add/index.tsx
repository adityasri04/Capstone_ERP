import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function ICInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={3}
            itemTypeName="Internal Consumables"
            redirectPath="/inventory-stock/internal-consumables"
            onCancel={() => navigate(-1)}
        />
    );
}