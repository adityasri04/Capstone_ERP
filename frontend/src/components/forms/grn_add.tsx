import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { toast } from "sonner";
import { createPOGRN } from "@/lib/api";
import { GRN, GRNItem } from "@/types/grn";

const GRNAdd = ({
  purchaseOrderId,
  items,
  supplierName,
  transporterName,
  onClose,
}: {
  purchaseOrderId: string;
  items: GRNItem[];
  supplierName: string;
  transporterName: string;
  onClose: () => void;
}) => {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<GRN>({
    defaultValues: {
      grn_no: "",
      grn_date: new Date().toISOString().split("T")[0], // Prefill with today's date
      supplier_name: supplierName, // Prefill supplier name
      transporter_name: transporterName, // Prefill transporter name
      items: items.map((item) => ({
        item_id: item.item_id,
        item_name: item.item_name, // Prefill item name
        material_code: item.material_code, // Prefill item code
        quantity_received: item.quantity || 0, // Prefill quantity from PO
        unit_price: item.unit_price || 0, // Prefill unit price from PO
        total_amount: item.total_per_item || 0, // Prefill total amount from PO
        batch_no: item.batch_no || "", // Prefill batch number from PO
      })),
    },
  });

  const { fields } = useFieldArray({
    control,
    name: "items",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data: GRN) => {
    setIsSubmitting(true);
    try {
      await createPOGRN({ ...data, purchase_order_no: purchaseOrderId });
      toast.success("GRN created successfully!");
      onClose(); // Close the form after successful submission
    } catch (error) {
      console.error("Error creating GRN:", error);
      toast.error("Failed to create GRN");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="grn_no" className="block text-sm font-medium">
          GRN No.
        </label>
        <input
          id="grn_no"
          type="text"
          {...register("grn_no", { required: "GRN No. is required" })}
          className={`mt-1 block w-full border ${errors.grn_no ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
        />
        {errors.grn_no && <p className="text-red-500 text-sm">{errors.grn_no.message}</p>}
      </div>

      <div>
        <label htmlFor="grn_date" className="block text-sm font-medium">
          GRN Date
        </label>
        <input
          id="grn_date"
          type="date"
          {...register("grn_date", { required: "GRN Date is required" })}
          className={`mt-1 block w-full border ${errors.grn_date ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
        />
        {errors.grn_date && <p className="text-red-500 text-sm">{errors.grn_date.message}</p>}
      </div>

      <div>
        <label htmlFor="supplier_name" className="block text-sm font-medium">
          Supplier Name
        </label>
        <input
          id="supplier_name"
          type="text"
          {...register("supplier_name", { required: "Supplier Name is required" })}
          className={`mt-1 block w-full border ${errors.supplier_name ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
        />
        {errors.supplier_name && (
          <p className="text-red-500 text-sm">{errors.supplier_name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="transporter_name" className="block text-sm font-medium">
          Transporter Name
        </label>
        <input
          id="transporter_name"
          type="text"
          {...register("transporter_name", { required: "Transporter Name is required" })}
          className={`mt-1 block w-full border ${errors.transporter_name ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
        />
        {errors.transporter_name && (
          <p className="text-red-500 text-sm">{errors.transporter_name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="approve_grn" className="block text-sm font-medium">
          Approve GRN
        </label>
        <select
          id="approve_grn"
          {...register("approve_grn", { required: "Approval status is required" })}
          className={`mt-1 block w-full border ${errors.approve_grn ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
        >
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </select>
        {errors.approve_grn && <p className="text-red-500 text-sm">{errors.approve_grn.message}</p>}
      </div>

      <div>
        <h3 className="text-lg font-medium mb-4">GRN Items</h3>
        {fields.map((field, index) => (
          <div key={field.id} className="border p-4 rounded-md mb-4">
            <h4 className="text-md font-medium mb-2">Item {index + 1}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium">Item Name</label>
                <input
                  type="text"
                  value={field.item_name}
                  disabled
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Item Code</label>
                <input
                  type="text"
                  value={field.material_code}
                  disabled
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm bg-gray-100"
                />
              </div>

              <div>
                <label
                  htmlFor={`items.${index}.quantity_received`}
                  className="block text-sm font-medium"
                >
                  Quantity Received
                </label>
                <input
                  id={`items.${index}.quantity_received`}
                  type="number"
                  {...register(`items.${index}.quantity_received`, {
                    required: "Quantity is required",
                  })}
                  className={`mt-1 block w-full border ${errors.items?.[index]?.quantity_received ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
                />
                {errors.items?.[index]?.quantity_received && (
                  <p className="text-red-500 text-sm">
                    {errors.items[index].quantity_received.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={`items.${index}.unit_price`} className="block text-sm font-medium">
                  Unit Price
                </label>
                <input
                  id={`items.${index}.unit_price`}
                  type="number"
                  {...register(`items.${index}.unit_price`, { required: "Unit Price is required" })}
                  className={`mt-1 block w-full border ${errors.items?.[index]?.unit_price ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
                />
                {errors.items?.[index]?.unit_price && (
                  <p className="text-red-500 text-sm">{errors.items[index].unit_price.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor={`items.${index}.total_amount`}
                  className="block text-sm font-medium"
                >
                  Total Amount
                </label>
                <input
                  id={`items.${index}.total_amount`}
                  type="number"
                  {...register(`items.${index}.total_amount`, {
                    required: "Total Amount is required",
                  })}
                  className={`mt-1 block w-full border ${errors.items?.[index]?.total_amount ? "border-red-500" : "border-gray-300"} rounded-md shadow-sm`}
                />
                {errors.items?.[index]?.total_amount && (
                  <p className="text-red-500 text-sm">{errors.items[index].total_amount.message}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="mr-2 bg-gray-300 text-gray-800 px-4 py-2 rounded-md"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`bg-blue-600 text-white px-4 py-2 rounded-md ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {isSubmitting ? "Submitting..." : "Create GRN"}
        </button>
      </div>
    </form>
  );
};

export default GRNAdd;
