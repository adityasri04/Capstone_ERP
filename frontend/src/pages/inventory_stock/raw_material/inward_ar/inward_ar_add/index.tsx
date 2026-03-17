import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function RMInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={1}
            itemTypeName="Raw Material"
            redirectPath="/inventory-stock/raw-material"
            onCancel={() => navigate(-1)}
        />
    );
}