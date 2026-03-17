import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function PMUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={7}
      itemTypeName="Packing Material"
      redirectPath="/inventory-stock/packing-material"
    />
  );
}