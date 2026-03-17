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
  FormMessage
} from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { CirclePlus } from "lucide-react";

// 🧾 Schema
const InternalConsumablesSchema = z.object({
  item_code: z.string().optional(),
  item_name: z.string().optional(),
  item_category: z.string().optional(),
  item_group: z.string().optional(),
  hsn_code: z.string().optional(),
  price: z.string().optional(),
  default_vendor: z.union([z.string(), z.number()]).optional(),
  shelf_life: z.string().optional(),
  unit_of_measurement: z.string().optional()
});

export type InternalConsumablesFormData = z.infer<typeof InternalConsumablesSchema>;

// 📋 Component
export default function InternalConsumablesForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(InternalConsumablesSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Item Name */}
          <FormField
            control={form.control}
            name="item_name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                  </svg>
                  Item Name *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item name" 
                    {...field} 
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Item Category */}
          <FormField
            control={form.control}
            name="item_category"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Item Category
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item category" 
                    {...field} 
                    className="border-gray-300 focus:border-violet-500 focus:ring-violet-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Item Group */}
          <FormField
            control={form.control}
            name="item_group"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Item Group
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item group" 
                    {...field} 
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* HSN/SAC Code */}
          <FormField
            control={form.control}
            name="hsn_code"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  HSN/SAC Code
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter HSN/SAC code" 
                    {...field} 
                    className="font-mono border-gray-300 focus:border-slate-500 focus:ring-slate-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Price */}
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  Price (₹)
                </FormLabel>
                <FormControl>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">₹</span>
                    <Input 
                      placeholder="0.00" 
                      type="number" 
                      step="0.01" 
                      {...field} 
                      className="pl-8 border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                    />
                  </div>
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Default Vendor */}
          <FormField
            control={form.control}
            name="default_vendor"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Default Vendor
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter default vendor" 
                    {...field} 
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Shelf Life */}
          <FormField
            control={form.control}
            name="shelf_life"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Shelf Life
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter shelf life (e.g., 12 months)" 
                    {...field} 
                    className="border-gray-300 focus:border-amber-500 focus:ring-amber-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Unit of Measurement */}
          <FormField
            control={form.control}
            name="unit_of_measurement"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  Unit of Measurement
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-white border-gray-200 shadow-lg">
                    <SelectItem value="PCS" className="hover:bg-indigo-50 cursor-pointer">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                        PCS (Pieces)
                      </div>
                    </SelectItem>
                    <SelectItem value="KGS" className="hover:bg-indigo-50 cursor-pointer">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                        KGS (Kilograms)
                      </div>
                    </SelectItem>
                    <SelectItem value="LTR" className="hover:bg-indigo-50 cursor-pointer">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        LTR (Liters)
                      </div>
                    </SelectItem>
                    <SelectItem value="MTR" className="hover:bg-indigo-50 cursor-pointer">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mr-2"></div>
                        MTR (Meters)
                      </div>
                    </SelectItem>
                    <SelectItem value="BOX" className="hover:bg-indigo-50 cursor-pointer">
                      <div className="flex items-center">
                        <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                        BOX (Boxes)
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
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
              className="px-6 py-2 bg-gradient-to-r from-purple-500 to-violet-600 text-white hover:from-purple-600 hover:to-violet-700 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <CirclePlus size={16} className="mr-2" />
              Create Consumable
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}