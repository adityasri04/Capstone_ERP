import { useEffect, useState } from "react";
import React from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "react-query";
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
import { AutoComplete, Option } from "../autocomplete";
import { getAllEnquiry, getEnquiryById, getCustomers } from "@/lib/api";
import { Enquiry } from "@/types/crm_enquiry";
import { Save } from "lucide-react";
import { DealerEndCustomerSelector } from "../dealer-end-customer-selector";

const QuotationSchema = z.object({
  enquiry_id: z.number().optional(),
  customer_name: z.string().min(1, "Customer is required"),
  end_customer_name: z.string().optional(),
  quotation_date: z.string().min(1, "Quotation date is required"),
  validity: z.string().min(1, "Validity is required"),
  status: z.enum(["accepted", "rejected", "on-hold"]),
  contact_number: z.string().optional(),
  address: z.string().optional(),
  email_id: z.string().optional(),
  reference: z.string().optional(),
  delivery_schedule: z.string().optional(),
  payment_terms: z.string().optional(),
  transportation: z.string().optional(),
  warranty_period: z.string().optional(),
  gst: z.string().optional(),
});

type QuotationFormData = z.infer<typeof QuotationSchema>;

interface Customer {
  customer_id: number;
  customer_name: string;
  company_name: string;
  contact_number: string;
  email: string;
  address: string;
}

interface AddQuotationFormProps {
  onSubmit: (data: QuotationFormData) => void;
  isLoading?: boolean;
}

export default function CRMAddQuotationForm({
  onSubmit,
  isLoading,
}: AddQuotationFormProps) {
  const form = useForm<QuotationFormData>({
    resolver: zodResolver(QuotationSchema),
    defaultValues: {
      status: "on-hold",
    },
  });

  const [selectedEnquiry, setSelectedEnquiry] = useState<Option | undefined>();
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");

  const { data: allEnquiries } = useQuery(
    "allEnquiries",
    getAllEnquiry
  );

  // Fetch all customers
  const { data: allCustomers = [], isLoading: isLoadingCustomers } = useQuery(
    ["allCustomers"],
    async () => {
      const customers = await getCustomers("customer");
      return customers || [];
    },
    { enabled: !selectedEnquiry }
  );

  // Fetch all dealers
  const { data: allDealers = [], isLoading: isLoadingDealers } = useQuery(
    ["allDealers"],
    async () => {
      const dealers = await getCustomers("dealer");
      return dealers || [];
    },
    { enabled: !selectedEnquiry }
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

  useEffect(() => {
    if (selectedEnquiry) {
      const fetchDetails = async () => {
        const enquiry: Enquiry = await getEnquiryById(selectedEnquiry.value);
        form.setValue("enquiry_id", parseInt(selectedEnquiry.value));
        form.setValue("customer_name", enquiry.customer_name ?? "");
        // Set end customer - this will be prefetched in the selector
        if (enquiry.end_customer_name) {
          form.setValue("end_customer_name", enquiry.end_customer_name);
        }
        form.setValue("contact_number", enquiry.contact_number);
        form.setValue("email_id", enquiry.email_id);
        form.setValue("address", enquiry.address);
      };
      fetchDetails();
    } else {
      // Reset form when enquiry is deselected
      form.setValue("enquiry_id", undefined);
      form.setValue("end_customer_name", "");
    }
  }, [selectedEnquiry, form]);

  const handleCustomerSelect = (customer: Customer) => {
    form.setValue("customer_name", customer.customer_name);
    form.setValue("contact_number", customer.contact_number);
    form.setValue("email_id", customer.email);
    form.setValue("address", customer.address);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Convert from Enquiry Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200">
          <div className="flex items-center space-x-2 mb-4">
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900">Convert from Enquiry (Optional)</h3>
          </div>
          <AutoComplete
            options={
              allEnquiries?.map((e: any) => ({
                label: `${e.customer_name} (ID: ${e.enquiry_id})`,
                value: String(e.enquiry_id),
              })) || []
            }
            value={selectedEnquiry}
            onValueChange={setSelectedEnquiry}
            placeholder="Search for an enquiry to convert..."
            emptyMessage="No enquiries found."
          />
        </div>

        {/* Customer Information Section */}
        <div>
          <div className="flex items-center space-x-2 mb-6">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Customer Information</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controller
              name="customer_name"
              control={form.control}
              render={({ field }) => (
                <FormItem className="space-y-2 md:col-span-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Customer Name *
                  </FormLabel>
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
                    placeholder="Enter or search customer name"
                    emptyMessage="No customers found."
                  />
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            {/* End Customer Selector */}
            <div className="md:col-span-2">
              <DealerEndCustomerSelector
                endCustomerValue={form.watch("end_customer_name")}
                onEndCustomerChange={(value) => form.setValue("end_customer_name", value)}
                customerName={form.watch("customer_name")}
              />
            </div>


            <FormField
              control={form.control}
              name="contact_number"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    Contact Number
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter contact number"
                      readOnly={!!selectedEnquiry}
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email_id"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter email address"
                      readOnly={!!selectedEnquiry}
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="space-y-2 md:col-span-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Address
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Enter full address"
                      readOnly={!!selectedEnquiry}
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Quotation Details Section */}
        <div>
          <div className="flex items-center space-x-2 mb-6">
            <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Quotation Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              control={form.control}
              name="quotation_date"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Quotation Date *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="date" 
                      {...field} 
                      placeholder="Select date" 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="validity"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Validity *
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter validity period" 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Status *
                  </FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="w-full border border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 rounded-md p-2 bg-white transition-all duration-200 shadow-sm"
                    >
                      <option value="">Select status</option>
                      <option value="on-hold">On Hold</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </FormControl>
                  <FormMessage className="text-red-500 text-xs" />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Additional Information Section */}
        <div>
          <div className="flex items-center space-x-2 mb-6">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Additional Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="reference"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    Reference
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter reference details" 
                      className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="delivery_schedule"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Delivery Schedule
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter delivery schedule" 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="payment_terms"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Payment Terms
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter payment terms" 
                      className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="transportation"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Transportation
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter transportation details" 
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="warranty_period"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Warranty Period
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter warranty period" 
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gst"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                    <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    GST (%)
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input 
                        {...field} 
                        placeholder="Enter GST rate" 
                        className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                      />
                      <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">%</span>
                    </div>
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            Fields marked with * are required
          </div>
          <Button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </>
            ) : (
              <>
                <Save size={16} />
                Create Quotation
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}