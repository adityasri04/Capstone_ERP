import { MouseEventHandler } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CirclePlus } from "lucide-react";

const ItemSchema = z.object({
  item_code: z.string().min(1, "Item Code is required"),
  name: z.string().min(1, "Item name is required"),
  rate: z.string().min(1, "Rate is required"),
  item_category: z.string().min(1, "Category is required"),
  moq: z.string().min(1, "MOQ is required"),
  uom: z.string().min(1, "Unit of Measurement is required"),
  item_quality: z.enum(["Good", "Average", "Bad"], {
    required_error: "Quality is required",
  }),
  po_id: z.string().min(1, "PO ID is required"),
  item_quantity: z.string().min(1, "Item Quantity is required"),
});

export default function AddItemsSuppliedForm({
  onSubmit,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(ItemSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">
          <FormField
            control={form.control}
            name="item_code"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Code</FormLabel>
                <FormControl>
                  <Input placeholder="Enter item code" {...field} />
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
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Item name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rate (₹)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="item_category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Category</FormLabel>
                <FormControl>
                  <Input placeholder="Enter category" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="moq"
            render={({ field }) => (
              <FormItem>
                <FormLabel>MOQ</FormLabel>
                <FormControl>
                  <Input placeholder="Minimum Order Quantity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="uom"
            render={({ field }) => (
              <FormItem>
                <FormLabel>UOM</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background
                      file:border-0 file:bg-transparent file:text-sm file:font-medium
                      placeholder:text-muted-foreground focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                      disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select UOM</option>
                    <option value="Kg">Kg</option>
                    <option value="Litre">Litre</option>
                    <option value="Piece">Piece</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="item_quality"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Quality</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background
                      file:border-0 file:bg-transparent file:text-sm file:font-medium
                      placeholder:text-muted-foreground focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                      disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Quality</option>
                    <option value="Good">Good</option>
                    <option value="Average">Average</option>
                    <option value="Bad">Bad</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="po_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PO ID</FormLabel>
                <FormControl>
                  <Input placeholder="Enter PO ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="item_quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Quantity</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Enter quantity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="po_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PO ID</FormLabel>
                <FormControl>
                  <Input placeholder="Enter PO ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="item_quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Item Quantity</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="Enter quantity" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="pt-6">
          <Button type="submit" className="bg-blue-600 text-white">
            <CirclePlus size={16} className="mr-2" />
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
}
