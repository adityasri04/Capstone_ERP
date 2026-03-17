import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function FGInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={5}
            itemTypeName="Finished Goods"
            redirectPath="/inventory-stock/finished-goods"
            onCancel={() => navigate(-1)}
        />
    );
}