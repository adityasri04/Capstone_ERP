import { z } from "zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { CirclePlus } from "lucide-react";

// 👉 Schema
const InvoiceTradingInvoiceSchema = z.object({
  customer: z.string().min(1, "Customer is required"),
  billAddress: z.string().min(1, "Bill address is required"),
  shipAddress: z.string().min(1, "Shipping address is required"),
  customerGstin: z.string().min(1, "GSTIN is required"),
  orderDetails: z.string().optional(),
  invoiceNo: z.string().min(1, "Invoice No. is required"),
  date: z.string().min(1, "Date is required"),
  dueDate: z.string().optional(),
  reverseCharge: z.boolean(),
  totalInvoiceAmount: z.number().optional(),

  type: z.enum(["tax", "proforma"]), // ✅ Added type field

  transportName: z.string().optional(),
  vehicleRegistrationNo: z.string().optional(),
  dateOfSupply: z.string().optional(),
  placeOfSupply: z.string().optional(),

  cgst: z.number().optional(),
  sgst: z.number().optional(),
  igst: z.number().optional(),
  pAndFNo: z.string().optional(),
});

type InvoiceTradingInvoiceFormData = z.infer<typeof InvoiceTradingInvoiceSchema>;

interface InvoiceTradingInvoiceFormProps {
  onSubmit: SubmitHandler<InvoiceTradingInvoiceFormData>;
  defaultValues?: Partial<InvoiceTradingInvoiceFormData>;
}

export default function InvoiceTradingInvoiceForm({
  onSubmit,
  defaultValues = {},
}: InvoiceTradingInvoiceFormProps) {
  const form = useForm<InvoiceTradingInvoiceFormData>({
    resolver: zodResolver(InvoiceTradingInvoiceSchema),
    defaultValues: {
      type: "tax", // default value
      reverseCharge: false,
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <h2 className="text-xl font-semibold">Customer Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          <FormField
            control={form.control}
            name="customer"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Customer</FormLabel>
                <FormControl>
                  <Input placeholder="Customer Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="customerGstin"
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
            control={form.control}
            name="billAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Billing Address</FormLabel>
                <FormControl>
                  <Input placeholder="Billing Address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="shipAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Shipping Address</FormLabel>
                <FormControl>
                  <Input placeholder="Shipping Address" {...field} />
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

          {/* ✅ Type Dropdown */}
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
          <FormField
            control={form.control}
            name="reverseCharge"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reverse Charge</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    value={field.value ? "true" : "false"}
                    onChange={(e) => field.onChange(e.target.value === "true")}
                    className="border border-input bg-background rounded-md px-3 py-2 w-full shadow-sm"
                  >
                    <option value="false">No</option>
                    <option value="true">Yes</option>
                  </select>
                </FormControl>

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

        <h2 className="text-xl font-semibold pt-4">Transport Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
          <FormField
            control={form.control}
            name="transportName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Transport Name</FormLabel>
                <FormControl>
                  <Input placeholder="Transporter name" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="vehicleRegistrationNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle Registration No.</FormLabel>
                <FormControl>
                  <Input placeholder="MH12AB1234" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="dateOfSupply"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Supply</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="placeOfSupply"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Place of Supply</FormLabel>
                <FormControl>
                  <Input placeholder="Location" {...field} />
                </FormControl>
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
