// FILE: frontend/src/components/forms/items_vendor.tsx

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
import { CirclePlus, Hash, Box, Award, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

// The schema now only includes fields the user needs to enter manually.
const ItemSchema = z.object({
  item_code: z.string().min(1, "Item Code is required"),
  moq: z.preprocess(
    (val) => Number(val),
    z.number().min(1, "MOQ is required")
  ),
  item_quality: z.enum(["Good", "Average", "Bad"], {
    required_error: "Quality is required",
  }),
  date_of_purchase: z.string().optional(), // Optional purchase date
});

export default function AddItemsForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(ItemSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Item Code */}
          <FormField
            control={form.control}
            name="item_code"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Hash className="w-4 h-4 mr-2 text-blue-600" />
                  Item Code *
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item code from Item Master" 
                    {...field} 
                    className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* MOQ */}
          <FormField
            control={form.control}
            name="moq"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Box className="w-4 h-4 mr-2 text-indigo-600" />
                  MOQ *
                </FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    placeholder="Minimum Order Quantity" 
                    {...field} 
                    className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                  />
                </FormControl>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Item Quality */}
          <FormField
            control={form.control}
            name="item_quality"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Award className="w-4 h-4 mr-2 text-yellow-600" />
                  Item Quality *
                </FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 transition-all duration-200 shadow-sm">
                      <SelectValue placeholder="Select Quality" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="bg-white border-gray-200 shadow-lg">
                    <SelectItem value="Good">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span>Good</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Average">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                        <span>Average</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Bad">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        <span>Bad</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage className="text-red-500 text-xs" />
              </FormItem>
            )}
          />

          {/* Date of Purchase */}
          <FormField
            control={form.control}
            name="date_of_purchase"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                  <Calendar className="w-4 h-4 mr-2 text-purple-600" />
                  Date of Purchase (Optional)
                </FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field} 
                    className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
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
              Add Item
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
