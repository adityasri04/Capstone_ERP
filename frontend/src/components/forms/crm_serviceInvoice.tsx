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
import { 
  User, 
  MapPin, 
  Hash, 
  FileText, 
  Calendar, 
  Percent,
  DollarSign,
  UserCog,
  Save,
  Loader2,
  CirclePlus
} from "lucide-react";

// Schema
const ServiceInvoiceSchema = z.object({
  customer: z.string().min(1, "Customer name is required"),
  address: z.string().min(1, "Address is required"),
  customerGstin: z.string().min(1, "Customer GSTIN is required"),
  orderDetails: z.string().optional(),
  invoiceNo: z.string().min(1, "Invoice No. is required"),
  date: z.string().min(1, "Date is required"),
  reverseCharge: z.boolean(),
  serviceDetails: z.string().optional(),
  siteEngineerName: z.string().min(1, "Site Engineer Name is required"),
  dayOfVisit: z.string().min(1, "Day of Visit is required"),
  totalInvoiceAmount: z.number().optional(),
  cgst: z.number().optional(),
  sgst: z.number().optional(),
  igst: z.number().optional(),
  pAndFNo: z.string().optional(),
});

type ServiceInvoiceFormData = z.infer<typeof ServiceInvoiceSchema>;

interface ServiceInvoiceFormProps {
  onSubmit: (data: ServiceInvoiceFormData) => void;
  defaultValues?: Partial<ServiceInvoiceFormData>;
  isLoading?: boolean;
}

export default function ServiceInvoiceForm({
  onSubmit,
  defaultValues = {},
  isLoading = false,
}: ServiceInvoiceFormProps) {
  const form = useForm<ServiceInvoiceFormData>({
    resolver: zodResolver(ServiceInvoiceSchema),
    defaultValues: {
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
              name="customer"
              control={form.control}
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
              name="customerGstin"
              control={form.control}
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
              name="address"
              control={form.control}
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <MapPin className="w-4 h-4 text-green-600" />
                    <span>Address</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter customer address" 
                      {...field} 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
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
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="reverseCharge"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Reverse Charge</span>
                  </FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      value={field.value ? "true" : "false"}
                      onChange={(e) => field.onChange(e.target.value === "true")}
                      className="border border-gray-300 bg-background rounded-md px-3 py-2 w-full shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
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
        </div>

        {/* GST Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Percent className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">GST Details</h3>
              <p className="text-sm text-gray-600">Enter tax percentages</p>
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

        {/* Service Details Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <UserCog className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Service Details</h3>
              <p className="text-sm text-gray-600">Enter site engineer information</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              name="siteEngineerName"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <UserCog className="w-4 h-4 text-green-600" />
                    <span>Site Engineer Name</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter engineer name" 
                      {...field} 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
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
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>Day of Visit</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </FormControl>
                  <FormMessage />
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