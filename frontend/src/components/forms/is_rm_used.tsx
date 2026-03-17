import { MouseEventHandler, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { CirclePlus } from "lucide-react";
import LabelItem from "@/components/labelItem";
import { InventoryStockRawMaterial } from "@/types/inventory_stock_raw_material";

export const RawMaterialFormSchema = z.object({
  rm_id: z.string(),
  batch_id: z.string(),
  used_qty: z.string(),
});

export default function ISRMUsedForm({
  onSubmit,
  raw_materials,
  batch_no,
  defaultValues,
  onCancel,
  onItemChange,
}: {
  onSubmit: SubmitHandler<z.infer<typeof RawMaterialFormSchema>>;
  raw_materials: InventoryStockRawMaterial[];
  batch_no: any[];
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: z.infer<typeof RawMaterialFormSchema>;
  onItemChange?: (itemId: string) => void;
}) {
  const form = useForm<z.infer<typeof RawMaterialFormSchema>>({
    resolver: zodResolver(RawMaterialFormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  const [selectedRawMaterial, setSelectedRawMaterial] = useState<InventoryStockRawMaterial | null>(null);
  const [selectedBatchNo, setSelectedBatchNo] = useState<InventoryStockRawMaterial | null>(null);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div>
          <FormField
            control={form.control}
            name="rm_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Raw Material</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    const selectedRM = raw_materials.find((rm) => rm.id === value);
                    setSelectedRawMaterial(selectedRM || null);
                    if (onItemChange) {
                      onItemChange(value);
                    }
                  }}
                  defaultValue={field.value}
                  value={field.value ?? ""}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Search" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {raw_materials.map((rm) => (
                      <SelectItem key={rm.id} value={rm.id}>
                        {rm.name || rm.item_name || rm.item_code || rm.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {selectedRawMaterial && (
            <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24 pt-4">
              <LabelItem label="ID">{selectedRawMaterial.id}</LabelItem>
              <LabelItem label="Code">{selectedRawMaterial.item_code || selectedRawMaterial.code}</LabelItem>
              <LabelItem label="Name">{selectedRawMaterial.name}</LabelItem>
              <LabelItem label="UOM">{selectedRawMaterial.uom}</LabelItem>
              {selectedRawMaterial.total_inward && (
                <>
                  <LabelItem label="Total Inward">{selectedRawMaterial.total_inward}</LabelItem>
                  <LabelItem label="Total Used">{selectedRawMaterial.total_used}</LabelItem>
                  <LabelItem label="Available">{selectedRawMaterial.available}</LabelItem>
                </>
              )}
            </div>
          )}

          <div className="pt-10" />

          <FormField
            control={form.control}
            name="batch_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Self Batch No.</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    const selectedBatch = batch_no.find((batch) => batch.id === value);
                    setSelectedBatchNo(selectedBatch || null);
                  }}
                  defaultValue={field.value}
                  value={field.value ?? ""}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Search" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {batch_no.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.name || batch.item_name || batch.item_code || batch.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {selectedBatchNo && (
            <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24 pt-4">
              <LabelItem label="Batch Number">{selectedBatchNo.name}</LabelItem>
              <LabelItem label="Batch Code">{selectedBatchNo.item_code}</LabelItem>
            </div>
          )}

          <div className="pt-10" />

          <FormField
            control={form.control}
            name="used_qty"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Used Quantity</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Used Quantity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-4 pt-8">
          <Button type="button" onClick={onCancel} variant={"outline"}>
            Cancel
          </Button>

          <Button type="submit" className="bg-[#7181E7]">
            <CirclePlus size={16} className="mr-2" />
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
}