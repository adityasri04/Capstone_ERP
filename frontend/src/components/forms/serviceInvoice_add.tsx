import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { CirclePlus } from "lucide-react";

// Schema
const InvoiceServiceInvoiceSchema = z.object({
  customer: z.string().min(1, "Customer name is required"),
  address: z.string().min(1, "Address is required"),
  customerGstin: z.string().min(1, "Customer GSTIN is required"),
  orderDetails: z.string().optional(),
  invoiceNo: z.string().min(1, "Invoice No. is required"),
  date: z.string().min(1, "Date is required"),
  dueDate: z.string().optional(),
  reverseCharge: z.boolean(),
  serviceDetails: z.string().optional(),
  siteEngineerName: z.string().min(1, "Site Engineer Name is required"),
  dayOfVisit: z.string().min(1, "Day of Visit is required"),
  totalInvoiceAmount: z.number().optional(),

  type: z.enum(["tax", "proforma"]), // Type field (tax/proforma)

  cgst: z.number().optional(),
  sgst: z.number().optional(),
  igst: z.number().optional(),
  pAndFNo: z.string().optional(),
});

type InvoiceServiceInvoiceFormData = z.infer<typeof InvoiceServiceInvoiceSchema>;

interface InvoiceServiceInvoiceFormProps {
  onSubmit: (data: InvoiceServiceInvoiceFormData) => void;
  defaultValues?: Partial<InvoiceServiceInvoiceFormData>;
}

export default function InvoiceServiceInvoiceForm({
  onSubmit,
  defaultValues = {},
}: InvoiceServiceInvoiceFormProps) {
  const form = useForm<InvoiceServiceInvoiceFormData>({
    resolver: zodResolver(InvoiceServiceInvoiceSchema),
    defaultValues: {
      reverseCharge: false,
      type: "tax", // default value
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <h2 className="text-xl font-semibold">Customer Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          <FormField
            name="customer"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer Name</FormLabel>
                <FormControl>
                  <Input placeholder="Customer Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="customerGstin"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer GSTIN</FormLabel>
                <FormControl>
                  <Input placeholder="GSTIN" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="address"
            control={form.control}
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Address</FormLabel>
                <FormControl>
                  <Input placeholder="Customer Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h2 className="text-xl font-semibold pt-4">Invoice Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-4">
          <FormField
            control={form.control}
            name="orderDetails"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Order Details</FormLabel>
                <FormControl>
                  <Input placeholder="Order details" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="invoiceNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Invoice No.</FormLabel>
                <FormControl>
                  <Input placeholder="Invoice number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dueDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Due Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Type Dropdown */}
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Type</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="border border-input bg-background rounded-md px-3 py-2 w-full shadow-sm"
                  >
                    <option value="tax">Tax</option>
                    <option value="proforma">Proforma</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          {/* Update to use Checkbox component instead of select */}
          <FormField
            control={form.control}
            name="reverseCharge"
            render={({ field }) => (
              <FormItem className="flex flex-row items-center space-x-3 space-y-0">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Reverse Charge</FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="pAndFNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>P&amp;F No.</FormLabel>
                <FormControl>
                  <Input placeholder="Enter P&F No." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <h2 className="text-xl font-semibold pt-4">GST Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-12 gap-y-4">
          <FormField
            control={form.control}
            name="cgst"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CGST (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="sgst"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SGST (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="igst"
            render={({ field }) => (
              <FormItem>
                <FormLabel>IGST (%)</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="0"
                    {...field}
                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="totalInvoiceAmount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Total Invoice Amount</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0.00"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <h2 className="text-xl font-semibold pt-4">Service Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          <FormField
            name="siteEngineerName"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Site Engineer Name</FormLabel>
                <FormControl>
                  <Input placeholder="Engineer name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="dayOfVisit"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Day of Visit</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="pt-6">
          <Button type="submit" className="bg-blue-600 text-white">
            <CirclePlus size={16} className="mr-2" />
            {Object.keys(defaultValues).length > 0 ? "Update Invoice" : "Add Invoice"}
          </Button>
        </div>
      </form>
    </Form>
  );
}