import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function FGUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={5}
      itemTypeName="Finished Goods"
      redirectPath="/inventory-stock/finished-goods"
    />
  );
}
