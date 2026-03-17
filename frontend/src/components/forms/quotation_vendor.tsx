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
import { CirclePlus, FileText, Calendar, Building, MapPin, Hash, Package, Weight } from "lucide-react";

const QuotationSchema = z.object({
  quotation_no: z.string().min(1, "Quotation number is required"),
  issue_date: z.string().min(1, "Issue date is required"),
  validity: z.string().min(1, "Validity is required"),
  vendor_name: z.string().min(1, "Vendor name is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  pin: z.string().min(1, "PIN is required"),
  item_name: z.string().min(1, "Item name is required"),
  quantity: z.string().min(1, "Quantity is required"),
});

export default function AddQuotationForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(QuotationSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Quotation No */}
          <FormField
            control={form.control}
            name="quotation_no"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-blue-600" />
                  Quotation No *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter quotation number" 
                    {...field} 
                    className="font-mono border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Issue Date */}
          <FormField
            control={form.control}
            name="issue_date"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-green-600" />
                  Issue Date *
                </FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    className="border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Validity */}
          <FormField
            control={form.control}
            name="validity"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-orange-600" />
                  Validity *
                </FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Vendor Name */}
          <FormField
            control={form.control}
            name="vendor_name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Building className="w-4 h-4 mr-2 text-purple-600" />
                  Vendor Name *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter vendor name" 
                    {...field} 
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Address */}
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-red-600" />
                  Address *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter address" 
                    {...field} 
                    className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* City */}
          <FormField
            control={form.control}
            name="city"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-teal-600" />
                  City *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter city" 
                    {...field} 
                    className="border-gray-300 focus:border-teal-500 focus:ring-teal-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Pin */}
          <FormField
            control={form.control}
            name="pin"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Hash className="w-4 h-4 mr-2 text-indigo-600" />
                  PIN *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter postal code" 
                    type="number" 
                    {...field} 
                    className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Item Name */}
          <FormField
            control={form.control}
            name="item_name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Package className="w-4 h-4 mr-2 text-pink-600" />
                  Item Name *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item name" 
                    {...field} 
                    className="border-gray-300 focus:border-pink-500 focus:ring-pink-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Quantity */}
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Weight className="w-4 h-4 mr-2 text-emerald-600" />
                  Quantity *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="0" 
                    type="number" 
                    min={1} 
                    {...field} 
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            Fields marked with * are required
          </div>
          <div className="flex gap-4">
            <Button 
              type="button" 
              onClick={onCancel} 
              variant="outline"
              className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <CirclePlus size={16} className="mr-2" />
              Add Quotation
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
