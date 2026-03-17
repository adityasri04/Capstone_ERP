import GenericUsedForm from "@/components/forms/GenericUsedForm";

export default function SFUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={6}
      itemTypeName="Semi Furnished Goods"
      redirectPath="/inventory-stock/semi-furnished-goods"
    />
  );
}
