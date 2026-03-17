import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function SAUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={4}
      itemTypeName="Sub Assembly Goods"
      redirectPath="/inventory-stock/sub-assembly-goods"
    />
  );
}
