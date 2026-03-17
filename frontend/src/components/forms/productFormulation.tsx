import { MouseEventHandler } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Button } from "../ui/button";
import { CirclePlus } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { RawMaterial } from "@/types/raw_material";

export const ProductFormulationFormSchema = z.object({
  // id of the finished/packed/standard/etc item that this formulation belongs to
  item_master_id: z.string().nonempty(),
  // id of selected raw material or packing material
  rm_pm_item_id: z.string().nonempty(),
});

export default function ProductFormulationForm({
  onSubmit,
  onCancel,
  items,
  defaultValues,
}: {
  onSubmit: SubmitHandler<z.infer<typeof ProductFormulationFormSchema>>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  items: RawMaterial[];
  defaultValues?: z.infer<typeof ProductFormulationFormSchema>;
}) {
  const form = useForm<z.infer<typeof ProductFormulationFormSchema>>({
    // resolver: zodResolver(ProductFormulationFormSchema),
    defaultValues: defaultValues ?? {},
    values: defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">
          <FormField
            control={form.control}
            name="rm_pm_item_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Material</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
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
                    {items.map((x) => (
                      <SelectItem key={`${x.item_id}`} value={`${x.item_id}`}>
                        {x.item_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          

          
        </div>

        <div className="flex gap-4 pt-8">
          <Button onClick={onCancel} variant="outline">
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