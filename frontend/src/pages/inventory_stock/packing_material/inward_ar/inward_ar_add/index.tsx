import PurchaseOrderInwardForm from "@/components/forms/PurchaseOrderInwardForm";
import { useNavigate } from "react-router-dom";

export default function PMInwardARAdd() {
    const navigate = useNavigate();

    return (
        <PurchaseOrderInwardForm
            itemTypeId={7}
            itemTypeName="Packing Material"
            redirectPath="/inventory-stock/packing-material"
            onCancel={() => navigate(-1)}
        />
    );
}