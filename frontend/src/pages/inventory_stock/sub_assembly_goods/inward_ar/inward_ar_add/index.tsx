import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function SAInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={4}
            itemTypeName="Sub Assembly Goods"
            redirectPath="/inventory-stock/sub-assembly-goods"
            onCancel={() => navigate(-1)}
        />
    );
}