import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function PGUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={8}
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
    />
  );
}
