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
import { 
  User, 
  MapPin, 
  Hash, 
  FileText, 
  Calendar, 
  Truck,
  Car,
  MapPinned,
  Percent,
  DollarSign,
  Save,
  Loader2,
  CirclePlus
} from "lucide-react";
import { Checkbox } from "../ui/checkbox";

// 👉 Schema
const TradingInvoiceSchema = z.object({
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
  type: z.enum(["tax", "proforma"]),
  transportName: z.string().optional(),
  vehicleRegistrationNo: z.string().optional(),
  dateOfSupply: z.string().optional(),
  placeOfSupply: z.string().optional(),
  cgst: z.number().optional(),
  sgst: z.number().optional(),
  igst: z.number().optional(),
  pAndFNo: z.string().optional(),
});

type TradingInvoiceFormData = z.infer<typeof TradingInvoiceSchema>;

interface TradingInvoiceFormProps {
  onSubmit: SubmitHandler<TradingInvoiceFormData>;
  defaultValues?: Partial<TradingInvoiceFormData>;
  isLoading?: boolean;
}

export default function TradingInvoiceForm({
  onSubmit,
  defaultValues = {},
  isLoading = false,
}: TradingInvoiceFormProps) {
  const form = useForm<TradingInvoiceFormData>({
    resolver: zodResolver(TradingInvoiceSchema),
    defaultValues: {
      type: "tax",
      reverseCharge: false,
      ...defaultValues,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Customer Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Customer Details</h3>
              <p className="text-sm text-gray-600">Enter customer information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="customer"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Customer Name</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter customer name" 
                      {...field} 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Hash className="w-4 h-4 text-orange-600" />
                    <span>Customer GSTIN</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter GSTIN" 
                      {...field} 
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 font-mono"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <MapPin className="w-4 h-4 text-green-600" />
                    <span>Billing Address</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter billing address" 
                      {...field} 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <MapPinned className="w-4 h-4 text-teal-600" />
                    <span>Shipping Address</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter shipping address" 
                      {...field} 
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Invoice Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <FileText className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Invoice Details</h3>
              <p className="text-sm text-gray-600">Enter invoice information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="orderDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <FileText className="w-4 h-4 text-gray-600" />
                    <span>Order Details</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter order details" 
                      {...field} 
                      className="border-gray-300 focus:border-gray-500 focus:ring-gray-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="invoiceNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Hash className="w-4 h-4 text-purple-600" />
                    <span>Invoice No.</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter invoice number" 
                      {...field} 
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 font-mono"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>Date</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <span>Due Date</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Type</span>
                  </FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="border border-gray-300 bg-background rounded-md px-3 py-2 w-full shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    >
                      <option value="tax">Tax Invoice</option>
                      <option value="proforma">Proforma Invoice</option>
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Hash className="w-4 h-4 text-teal-600" />
                    <span>P&F No.</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter P&F No." 
                      {...field} 
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="reverseCharge"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-lg border border-gray-300 p-4 bg-gray-50">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-gray-700 font-medium">
                      Reverse Charge Applicable
                    </FormLabel>
                    <p className="text-sm text-gray-500">Check if reverse charge mechanism applies</p>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* GST Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Percent className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">GST Details</h3>
              <p className="text-sm text-gray-600">Enter tax percentages and total amount</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="cgst"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Percent className="w-4 h-4 text-red-600" />
                    <span>CGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      className="border-gray-300 focus:border-red-500 focus:ring-red-500"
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Percent className="w-4 h-4 text-orange-600" />
                    <span>SGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Percent className="w-4 h-4 text-indigo-600" />
                    <span>IGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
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
                <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <span>Total Invoice Amount</span>
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                      className="pl-8 border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Transport Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Transport Details</h3>
              <p className="text-sm text-gray-600">Enter shipping and delivery information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="transportName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Truck className="w-4 h-4 text-green-600" />
                    <span>Transport Name</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter transporter name" 
                      {...field} 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="vehicleRegistrationNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Car className="w-4 h-4 text-blue-600" />
                    <span>Vehicle Registration No.</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., MH12AB1234" 
                      {...field} 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 font-mono uppercase"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="dateOfSupply"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>Date of Supply</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="placeOfSupply"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <MapPinned className="w-4 h-4 text-red-600" />
                    <span>Place of Supply</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter location" 
                      {...field} 
                      className="border-gray-300 focus:border-red-500 focus:ring-red-500"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.history.back()}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                {Object.keys(defaultValues).length > 0 ? (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Update Invoice</span>
                  </>
                ) : (
                  <>
                    <CirclePlus className="w-4 h-4" />
                    <span>Add Invoice</span>
                  </>
                )}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}