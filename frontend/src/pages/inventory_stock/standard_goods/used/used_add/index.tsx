import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function SGUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={2}
      itemTypeName="Standard Goods"
      redirectPath="/inventory-stock/standard-goods"
    />
  );
}