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
import { CirclePlus, Wrench, Zap, Cog, Columns } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "../ui/select";

// 🧾 Schema
const SubAssemblyGoodsSchema = z.object({
  item_code: z.string().optional(),
  item_name: z.string().optional(),
  sub_assembly_type: z.enum([
    "Mechanical",
    "Electrical",
    "Hydraulic",
    "Structural"
  ]).optional(),
  uom: z.string().optional(),
  bom_available: z.enum(["Yes", "No"]).optional(),
  parent_product: z.string().optional(),
  category: z.enum(["A", "B", "C"]).optional(),
  hsn_code: z.string().optional()
});

export type SubAssemblyGoodsFormData = z.infer<typeof SubAssemblyGoodsSchema>;

const subAssemblyTypeIcons: Record<string, React.ReactNode> = {
  "Mechanical": <Wrench className="h-4 w-4 text-orange-600" />,
  "Electrical": <Zap className="h-4 w-4 text-orange-600" />,
  "Hydraulic": <Cog className="h-4 w-4 text-orange-600" />,
  "Structural": <Columns className="h-4 w-4 text-orange-600" />
};

// 📋 Component
export default function SubAssemblyGoodsForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(SubAssemblyGoodsSchema),
    defaultValues,
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Item Name */}
          <FormField
            control={form.control}
            name="item_name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>Item Name</span>
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter item name" 
                    {...field}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg transition-all duration-200"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Sub Assembly Type Dropdown */}
          <FormField
            control={form.control}
            name="sub_assembly_type"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>Sub-Assembly Type</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg h-11 transition-all duration-200">
                      <SelectValue placeholder="Select assembly type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-lg border-gray-200">
                    <SelectItem value="Mechanical" className="py-3 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-3">
                        {subAssemblyTypeIcons["Mechanical"]}
                        <div>
                          <div className="font-medium text-gray-900">Mechanical</div>
                          <div className="text-xs text-gray-500">Moving parts & mechanisms</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="Electrical" className="py-3 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-3">
                        {subAssemblyTypeIcons["Electrical"]}
                        <div>
                          <div className="font-medium text-gray-900">Electrical</div>
                          <div className="text-xs text-gray-500">Wiring & electronic components</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="Hydraulic" className="py-3 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-3">
                        {subAssemblyTypeIcons["Hydraulic"]}
                        <div>
                          <div className="font-medium text-gray-900">Hydraulic</div>
                          <div className="text-xs text-gray-500">Fluid power systems</div>
                        </div>
                      </div>
                    </SelectItem>
                    <SelectItem value="Structural" className="py-3 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-3">
                        {subAssemblyTypeIcons["Structural"]}
                        <div>
                          <div className="font-medium text-gray-900">Structural</div>
                          <div className="text-xs text-gray-500">Framework & support elements</div>
                        </div>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Unit of Measure */}
          <FormField
            control={form.control}
            name="uom"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>Unit of Measure</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg h-11 transition-all duration-200">
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-lg border-gray-200">
                    <SelectItem value="PCS" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">PCS</span>
                        <span className="text-xs text-gray-500 ml-2">Pieces</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="KGS" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">KGS</span>
                        <span className="text-xs text-gray-500 ml-2">Kilograms</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="LTR" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">LTR</span>
                        <span className="text-xs text-gray-500 ml-2">Liters</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="MTR" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">MTR</span>
                        <span className="text-xs text-gray-500 ml-2">Meters</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="BOX" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">BOX</span>
                        <span className="text-xs text-gray-500 ml-2">Boxes</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* BOM Availability Dropdown */}
          <FormField
            control={form.control}
            name="bom_available"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>BOM Available</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg h-11 transition-all duration-200">
                      <SelectValue placeholder="Select availability" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-lg border-gray-200">
                    <SelectItem value="Yes" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span className="font-medium text-green-700">Yes</span>
                        <span className="text-xs text-gray-500 ml-2">BOM is available</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="No" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                        <span className="font-medium text-red-700">No</span>
                        <span className="text-xs text-gray-500 ml-2">BOM not available</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Parent Product */}
          <FormField
            control={form.control}
            name="parent_product"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>Parent Product</span>
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter parent finished good" 
                    {...field}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg transition-all duration-200"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Category Dropdown */}
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>Category</span>
                </FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg h-11 transition-all duration-200">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="rounded-lg border-gray-200">
                    <SelectItem value="A" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-600 rounded-full"></span>
                        <span className="font-medium">Category A</span>
                        <span className="text-xs text-gray-500 ml-2">High priority</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="B" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                        <span className="font-medium">Category B</span>
                        <span className="text-xs text-gray-500 ml-2">Medium priority</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="C" className="py-2 cursor-pointer hover:bg-orange-50">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-orange-400 rounded-full"></span>
                        <span className="font-medium">Category C</span>
                        <span className="text-xs text-gray-500 ml-2">Standard priority</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* HSN Code */}
          <FormField
            control={form.control}
            name="hsn_code"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  <span>HSN/SAC Code</span>
                </FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Enter HSN/SAC code" 
                    {...field}
                    className="border-gray-300 focus:border-orange-500 focus:ring-orange-500/20 rounded-lg transition-all duration-200"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-4 pt-8 border-t border-gray-100 mt-8">
          <Button 
            type="button" 
            onClick={onCancel} 
            variant="outline"
            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-all duration-200"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="px-6 py-2 bg-gradient-to-r from-orange-500 to-amber-600 text-white hover:from-orange-600 hover:to-amber-700 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            <CirclePlus size={16} className="mr-2" />
            Add Sub Assembly Goods
          </Button>
        </div>
      </form>
    </Form>
  );
}
