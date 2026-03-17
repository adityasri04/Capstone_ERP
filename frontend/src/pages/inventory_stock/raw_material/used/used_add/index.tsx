import GenericUsedForm from "@/components/forms/GenericUsedForm";
import { useNavigate } from "react-router-dom";

export default function RMUsedAdd() {
    const navigate = useNavigate();

    return (
        <GenericUsedForm
            itemTypeId={1}
            itemTypeName="Raw Material"
            redirectPath="/inventory-stock/raw-material"
            onCancel={() => navigate(-1)}
        />
    );
}
