import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function ICUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={3}
      itemTypeName="Internal Consumables"
      redirectPath="/inventory-stock/internal-consumables"
    />
  );
}
