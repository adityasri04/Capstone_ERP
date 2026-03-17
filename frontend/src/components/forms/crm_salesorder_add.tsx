import { MouseEventHandler, useEffect, useState } from "react";
import React from "react";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "react-query";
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
  Percent,
  Save,
  Loader2,
  Package
} from "lucide-react";
import { DealerEndCustomerSelector } from "../dealer-end-customer-selector";
import { AutoComplete, Option } from "../autocomplete";
import { getCustomers } from "@/lib/api";

const SalesOrderSchema = z.object({
  sales_order_id: z.string().optional(),
  customer_name: z.string().min(1, "Customer Name is required"),
  end_customer_name: z.string().optional(),
  proposed_delivery_date: z
    .string()
    .min(1, "Proposed Delivery Date is required"),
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
  gst: z.string().optional(),
});

// Export type for the edit page to use
export type SalesOrderFormData = z.infer<typeof SalesOrderSchema>;

interface Customer {
  customer_id: number;
  customer_name: string;
  contact_number: string;
  email: string;
  address: string;
}

interface AddSalesOrderFormProps {
  onSubmit: SubmitHandler<SalesOrderFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<SalesOrderFormData>;
  readOnlyExcept?: string;
  isLoading?: boolean;
  submitText?: string;
}

export default function CRMAddSalesOrderForm({
  onSubmit,
  defaultValues = {},
  readOnlyExcept,
  isLoading,
  submitText,
  onCancel,
}: AddSalesOrderFormProps) {
  const form = useForm<SalesOrderFormData>({
    resolver: zodResolver(SalesOrderSchema),
    defaultValues,
  });

  const isReadOnly = (fieldName: string) =>
    readOnlyExcept ? readOnlyExcept !== fieldName : false;

  const [customerSearchQuery, setCustomerSearchQuery] = useState("");

  // Fetch all customers
  const { data: allCustomers = [], isLoading: isLoadingCustomers } = useQuery(
    ["allCustomers"],
    async () => {
      const customers = await getCustomers("customer");
      return customers || [];
    },
    { enabled: !isReadOnly("customer_name") }
  );

  // Fetch all dealers
  const { data: allDealers = [], isLoading: isLoadingDealers } = useQuery(
    ["allDealers"],
    async () => {
      const dealers = await getCustomers("dealer");
      return dealers || [];
    },
    { enabled: !isReadOnly("customer_name") }
  );

  // Combine and filter customers and dealers based on search query
  const customerOptions = React.useMemo(() => {
    const all = [...allCustomers, ...allDealers];
    
    if (!customerSearchQuery || customerSearchQuery.length < 1) {
      return all.map((c: any) => ({
        label: c.name || c.customer_name,
        value: c.name || c.customer_name,
        original: {
          customer_id: c.customer_id,
          customer_name: c.name || c.customer_name,
          contact_number: c.contact_number || "",
          email: c.email || "",
          address: c.address || "",
        },
      }));
    }

    const query = customerSearchQuery.toLowerCase();
    return all
      .filter((c: any) => {
        const name = (c.name || c.customer_name || "").toLowerCase();
        return name.includes(query);
      })
      .map((c: any) => ({
        label: c.name || c.customer_name,
        value: c.name || c.customer_name,
        original: {
          customer_id: c.customer_id,
          customer_name: c.name || c.customer_name,
          contact_number: c.contact_number || "",
          email: c.email || "",
          address: c.address || "",
        },
      }));
  }, [allCustomers, allDealers, customerSearchQuery]);

  const isCustomerSearchLoading = isLoadingCustomers || isLoadingDealers;

  const handleCustomerSelect = (customer: Customer) => {
    form.setValue("customer_name", customer.customer_name);
    form.setValue("address", customer.address || "");
    // End Customer will automatically update via DealerEndCustomerSelector
    // since it receives customerName prop
  };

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
            <Controller
              name="customer_name"
              control={form.control}
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Customer Name</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <AutoComplete
                      options={customerOptions || []}
                      value={
                        field.value
                          ? { label: field.value, value: field.value }
                          : undefined
                      }
                      onValueChange={(selectedOption: Option) => {
                        if (selectedOption && selectedOption.original) {
                          handleCustomerSelect(selectedOption.original);
                          field.onChange(selectedOption.value);
                        }
                      }}
                      onInputChange={setCustomerSearchQuery}
                      isLoading={isCustomerSearchLoading}
                      placeholder="Type to search for a customer..."
                      emptyMessage="No customers found."
                      disabled={isReadOnly("customer_name")}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* End Customer Selector */}
            <div className="md:col-span-3">
              <DealerEndCustomerSelector
                endCustomerValue={form.watch("end_customer_name")}
                onEndCustomerChange={(value) => form.setValue("end_customer_name", value)}
                customerName={form.watch("customer_name")}
                disabled={isReadOnly("end_customer_name")}
              />
            </div>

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
                      readOnly={isReadOnly("date")}
                      disabled={isReadOnly("date")}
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
                      readOnly={isReadOnly("address")}
                      disabled={isReadOnly("address")}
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
                      readOnly={isReadOnly("proposed_delivery_date")}
                      disabled={isReadOnly("proposed_delivery_date")}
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
                      readOnly={isReadOnly("delivery_challan")}
                      disabled={isReadOnly("delivery_challan")}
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
                      readOnly={isReadOnly("delivery_by")}
                      disabled={isReadOnly("delivery_by")}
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
                      readOnly={isReadOnly("delivery_schedule")}
                      disabled={isReadOnly("delivery_schedule")}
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
                      readOnly={isReadOnly("transportation")}
                      disabled={isReadOnly("transportation")}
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
                      readOnly={isReadOnly("payment_method")}
                      disabled={isReadOnly("payment_method")}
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
                      readOnly={isReadOnly("payment_terms")}
                      disabled={isReadOnly("payment_terms")}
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
                      readOnly={isReadOnly("price_basis")}
                      disabled={isReadOnly("price_basis")}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gst"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Percent className="w-4 h-4 text-orange-600" />
                    <span>GST</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter GST rate"
                      {...field}
                      readOnly={isReadOnly("gst")}
                      disabled={isReadOnly("gst")}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500"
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
                <FormItem className="md:col-span-2">
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span>Warranty Period</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Warranty duration and terms"
                      {...field}
                      readOnly={isReadOnly("warranty_period")}
                      disabled={isReadOnly("warranty_period")}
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
            onClick={(e) => {
              if (onCancel) onCancel(e);
              else window.history.back();
            }}
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            disabled={isLoading || (!!readOnlyExcept && readOnlyExcept !== "gst")}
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
                    <span>{submitText || "Submit"}</span>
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