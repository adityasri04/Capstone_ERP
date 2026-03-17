import { MouseEventHandler } from "react";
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
import { CirclePlus } from "lucide-react";
import { Loader2 } from "lucide-react";

const BOMSchema = z.object({
  sales_order_id: z.string().min(1, "Sales Order ID is required"),
  date: z.string().min(1, "Date is required"),
});

export type BOMFormValues = z.infer<typeof BOMSchema>;

export default function BOMForm({
  onSubmit,
  onCancel,
  defaultValues = {},
  salesOrders = [],
  loading = false,
}: {
  onSubmit: SubmitHandler<BOMFormValues>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<BOMFormValues>;
  salesOrders?: any[];
  loading?: boolean;
}) {
  const form = useForm<BOMFormValues>({
    resolver: zodResolver(BOMSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-2 gap-x-12 gap-y-4 pr-24">
          {/* Sales Order ID dropdown */}
          <FormField
            control={form.control}
            name="sales_order_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sales Order ID</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    disabled={loading}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm
                    ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
                    focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Sales Order</option>
                    {salesOrders.map((order) => (
                      <option 
                        key={order.sales_closed_order_id} 
                        value={order.sales_closed_order_id}
                      >
                        {`${order.sales_closed_order_id} - ${order.customer_name}`}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Date */}
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} disabled={loading} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-8">
          <Button onClick={onCancel} variant="outline" disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
          >
            {loading ? (
              <Loader2 size={16} className="mr-2 animate-spin" />
            ) : (
              <CirclePlus size={16} className="mr-2" />
            )}
            {loading ? "Processing..." : "Submit"}
          </Button>
        </div>
      </form>
    </Form>
  );
}