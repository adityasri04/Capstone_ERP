import { useState } from "react";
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
import { getCustomers } from "@/lib/api";
import { CirclePlus } from "lucide-react";
import { DealerEndCustomerSelector } from "../dealer-end-customer-selector";

const EnquiryFormSchema = z.object({
  customer_name: z.string().min(1, "Customer name is required"),
  end_customer_name: z.string().optional(),
  company_name: z.string().optional(),
  contact_number: z.string().optional(),
  email_id: z.string().email("Invalid email").optional(),
  address: z.string().optional(),
});

type EnquiryFormValues = z.infer<typeof EnquiryFormSchema>;

interface Customer {
    customer_id: number;
    customer_name: string;
    company_name: string;
    contact_number: string;
    email: string;
    address: string;
}

export default function AddEnquiryForm({
  onSubmit,
  isLoading,
}: {
  onSubmit: (data: EnquiryFormValues) => void;
  isLoading?: boolean;
}) {
  const form = useForm<EnquiryFormValues>({
    resolver: zodResolver(EnquiryFormSchema),
    defaultValues: {
        customer_name: "",
        end_customer_name: "",
        company_name: "",
        contact_number: "",
        email_id: "",
        address: "",
    }
  });

  const [customerSearchQuery, setCustomerSearchQuery] = useState("");

  // Fetch all customers
  const { data: allCustomers = [], isLoading: isLoadingCustomers } = useQuery(
    ["allCustomers"],
    async () => {
      const customers = await getCustomers("customer");
      return customers || [];
    }
  );

  // Fetch all dealers
  const { data: allDealers = [], isLoading: isLoadingDealers } = useQuery(
    ["allDealers"],
    async () => {
      const dealers = await getCustomers("dealer");
      return dealers || [];
    }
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
          company_name: c.company_name || "",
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
          company_name: c.company_name || "",
          contact_number: c.contact_number || "",
          email: c.email || "",
          address: c.address || "",
        },
      }));
  }, [allCustomers, allDealers, customerSearchQuery]);

  const isCustomerSearchLoading = isLoadingCustomers || isLoadingDealers;

  const handleCustomerSelect = (customer: Customer) => {
    form.setValue("customer_name", customer.customer_name);
    form.setValue("company_name", customer.company_name);
    form.setValue("contact_number", customer.contact_number);
    form.setValue("email_id", customer.email);
    form.setValue("address", customer.address);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Customer Name */}
          <Controller
            name="customer_name"
            control={form.control}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Customer Name *
                </FormLabel>
                <AutoComplete
                  options={customerOptions || []}
                  value={field.value ? { label: field.value, value: field.value } : undefined}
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

          {/* Company Name */}
          <FormField
            name="company_name"
            control={form.control}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Company Name
                </FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="Enter company name" 
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
          )}/>

          {/* Contact Number */}
          <FormField
            name="contact_number"
            control={form.control}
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
                    placeholder="Autofilled from customer" 
                    className="font-mono border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
          )}/>

          {/* Email ID */}
          <FormField
            name="email_id"
            control={form.control}
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  Email ID
                </FormLabel>
                <FormControl>
                  <Input 
                    type="email" 
                    {...field} 
                    placeholder="Autofilled from customer" 
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
          )}/>

          {/* Address - Full Width */}
          <FormField
            name="address"
            control={form.control}
            render={({ field }) => (
              <FormItem className="space-y-2 md:col-span-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Address
                </FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    placeholder="Autofilled from customer" 
                    className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
          )}/>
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
                Submitting...
              </>
            ) : (
              <>
                <CirclePlus size={16} />
                Submit Enquiry
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}