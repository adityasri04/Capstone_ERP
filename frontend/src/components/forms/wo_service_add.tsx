import { MouseEventHandler, useEffect } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CirclePlus, Loader2 } from "lucide-react";

const ServiceWorkorderSchema = z.object({
  code: z.string().min(1, "Code is required"),
  name: z.string().min(1, "Name is required"),
  quantity: z.string().min(1, "Quantity is required"),
  unit_price: z.string().min(1, "Unit Price is required"),
  total_price: z.string().min(1, "Total Price is required"),
});

export type ServiceWorkorderFormValues = z.infer<typeof ServiceWorkorderSchema>;

export default function ServiceWorkorderAddForm({
  onSubmit,
  onCancel,
  defaultValues = {},
  isSubmitting = false,
}: {
  onSubmit: SubmitHandler<ServiceWorkorderFormValues>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<ServiceWorkorderFormValues>;
  isSubmitting?: boolean;
}) {
  const form = useForm<ServiceWorkorderFormValues>({
    resolver: zodResolver(ServiceWorkorderSchema),
    defaultValues: {
      code: "",
      name: "",
      quantity: "1",
      unit_price: "0",
      total_price: "0",
      ...defaultValues,
    },
  });

  // Auto-calculate total_price whenever quantity or unit_price changes
  useEffect(() => {
    const quantity = parseFloat(form.watch("quantity") || "0");
    const unitPrice = parseFloat(form.watch("unit_price") || "0");
    
    if (!isNaN(quantity) && !isNaN(unitPrice)) {
      const total = (quantity * unitPrice).toFixed(2);
      form.setValue("total_price", total);
    }
  }, [form.watch("quantity"), form.watch("unit_price"), form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Code*</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter service code" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Service Name*</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Enter service name" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity*</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    placeholder="Enter quantity" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="unit_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit Price*</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    type="number" 
                    min="0" 
                    step="0.01" 
                    placeholder="Enter unit price" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="total_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Price</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    readOnly 
                    className="bg-gray-50" 
                    placeholder="Total price will be calculated" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-4 pt-6">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <CirclePlus size={16} className="mr-2" />
                Submit
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}