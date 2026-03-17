import { MouseEventHandler, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "../ui/form";
import { 
  CirclePlus, 
  User, 
  Calendar, 
  MapPin, 
  Truck,
  CreditCard,
  DollarSign,
  FileText,
  Shield,
  Save,
  Loader2,
  Package
} from "lucide-react";

// Zod Schema
const SalesOrderSchema = z.object({
  sales_order_id: z.string().optional(),
  customer_name: z.string().min(1, "Customer Name is required"),
  proposed_delivery_date: z.string().min(1, "Proposed Delivery Date is required"),
  delivery_challan: z.string().optional(),
  payment_method: z.string().optional(),
  delivery_by: z.string().optional(),
  date: z.string().min(1, "Date is required"),
  address: z.string().optional(),
  price_basis: z.string().optional(),
  delivery_schedule: z.string().optional(),
  payment_terms: z.string().optional(),
  transportation: z.string().optional(),
  warranty_period: z.string().optional(),
});

type ClosedOrderFormData = z.infer<typeof SalesOrderSchema>;

interface AddClosedOrderFormProps {
  onSubmit: SubmitHandler<ClosedOrderFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<ClosedOrderFormData>;
  isLoading?: boolean;
  submitText?: string;
}

export default function CRMAddClosedOrderForm({
  onSubmit,
  defaultValues = {},
  isLoading,
  submitText,
}: AddClosedOrderFormProps) {
  const form = useForm<ClosedOrderFormData>({
    resolver: zodResolver(SalesOrderSchema),
    defaultValues,
  });

  useEffect(() => {
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      form.reset(defaultValues);
    }
  }, [defaultValues, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Customer Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
              <p className="text-sm text-gray-600">Enter customer and order details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="customer_name"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Customer Name</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter customer name"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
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
                    <Calendar className="w-4 h-4 text-purple-600" />
                    <span>Order Date</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="md:col-span-3">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <MapPin className="w-4 h-4 text-green-600" />
                    <span>Address</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter delivery address"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Delivery Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Delivery Information</h3>
              <p className="text-sm text-gray-600">Shipping and delivery details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="proposed_delivery_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-green-600" />
                    <span>Proposed Delivery Date</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="delivery_challan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <FileText className="w-4 h-4 text-orange-600" />
                    <span>Delivery Challan</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Delivery challan no."
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="delivery_by"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Package className="w-4 h-4 text-teal-600" />
                    <span>Delivery By</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Delivery person / courier"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="delivery_schedule"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                    <span>Delivery Schedule</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Delivery schedule details"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="transportation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Truck className="w-4 h-4 text-blue-600" />
                    <span>Transportation</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. By Road / Self Pickup"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Payment Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <CreditCard className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Payment Information</h3>
              <p className="text-sm text-gray-600">Payment terms and pricing details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="payment_method"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <CreditCard className="w-4 h-4 text-purple-600" />
                    <span>Payment Method</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Bank Transfer / UPI / Cash"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="payment_terms"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>Payment Terms</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. 50% Advance, 50% on Delivery"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price_basis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <DollarSign className="w-4 h-4 text-green-600" />
                    <span>Price Basis</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g. Ex-Works, FOB"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="warranty_period"
              render={({ field }) => (
                <FormItem className="md:col-span-3">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Warranty Period</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Warranty duration and terms"
                      {...field}
                      disabled={isLoading}
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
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
            className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                {submitText === "Save Changes" ? (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{submitText}</span>
                  </>
                ) : (
                  <>
                    <CirclePlus className="w-4 h-4" />
                    <span>{submitText || "Create Closed Order"}</span>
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