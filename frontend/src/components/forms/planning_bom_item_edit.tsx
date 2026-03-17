import { z } from "zod";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CirclePlus, Plus, Trash2 } from "lucide-react";
import { MouseEventHandler, useEffect } from "react";

// Define raw material schema (parameters removed)
const RawMaterialSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Material name is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
});

// Define the form schema
const BomItemSchema = z.object({
  materials: z.array(RawMaterialSchema),
});

type BomItemFormValues = z.infer<typeof BomItemSchema>;

interface BomItemFormProps {
  onSubmit: SubmitHandler<BomItemFormValues>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  isSubmitting?: boolean;
  defaultValues?: Partial<BomItemFormValues>;
  productName?: string;
}

export default function BomItemEditForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
  defaultValues = { materials: [] },
  productName = "Unknown Product",
}: BomItemFormProps) {
  const form = useForm<BomItemFormValues>({
    resolver: zodResolver(BomItemSchema),
    defaultValues,
  });

  // Use field array to handle the dynamic materials list
  const { fields: materialFields, append: appendMaterial, remove: removeMaterial } = useFieldArray({
    control: form.control,
    name: "materials",
  });

  // Reset form when defaultValues change
  useEffect(() => {
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      form.reset(defaultValues);
    }
  }, [defaultValues, form]);

  // Add a new empty material
  const addMaterial = () => {
    appendMaterial({
      id: Date.now().toString(),
      name: "",
      quantity: 1,
    });
  };

  // Handle form submission
  const handleSubmit = (data: BomItemFormValues) => {
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <div className="space-y-8">
          <h2 className="text-lg font-medium">Raw Materials for {productName}</h2>

          {materialFields.length === 0 ? (
            <div className="p-4 border rounded-md bg-gray-50 text-center">
              <p className="text-gray-500 mb-4">No raw materials added yet.</p>
              <Button 
                type="button" 
                onClick={addMaterial} 
                className="bg-blue-600 text-white hover:bg-blue-700"
              >
                <Plus size={16} className="mr-2" /> Add Raw Material
              </Button>
            </div>
          ) : (
            <>
              {materialFields.map((field, materialIndex) => (
                <div key={field.id} className="border rounded-md p-4 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-md font-medium">Raw Material {materialIndex + 1}</h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeMaterial(materialIndex)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name={`materials.${materialIndex}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Material Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter material name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name={`materials.${materialIndex}.quantity`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Enter quantity"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                </div>
              ))}

              <Button
                type="button"
                variant="outline"
                onClick={addMaterial}
                className="flex items-center gap-2"
              >
                <Plus size={16} /> Add Another Raw Material
              </Button>
            </>
          )}
        </div>

        <div className="flex gap-4 pt-6">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={isSubmitting}
          >
            <CirclePlus size={16} className="mr-2" />
            {isSubmitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </form>
    </Form>
  );
}