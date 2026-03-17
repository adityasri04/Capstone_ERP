import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function PGInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={8}
            itemTypeName="Packed Goods"
            redirectPath="/inventory-stock/packed-goods"
            onCancel={() => navigate(-1)}
        />
    );
}