import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function SFInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={6}
            itemTypeName="Semi Furnished Goods"
            redirectPath="/inventory-stock/semi-furnished-goods"
            onCancel={() => navigate(-1)}
        />
    );
}