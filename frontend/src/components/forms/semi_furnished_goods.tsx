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
  import { CirclePlus, Settings, Package, CheckCircle, XCircle, TrendingUp } from "lucide-react";
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
  } from "../ui/select";

  // 🧾 Schema
  const SemiFurnishedGoodsSchema = z.object({
    item_code: z.string().optional(),
    item_name: z.string().optional(),
    stage_of_completion: z.string().optional(),
    uom: z.string().optional(),
    process_pending: z.string().optional(),
    is_stock_item: z.enum(["Yes", "No"]).optional(),
    batch_controlled: z.enum(["Yes", "No"]).optional(),
    quality_check_required: z.enum(["Yes", "No"]).optional(),
    category: z.enum(["A", "B", "C"]).optional(),
    hsn_code: z.string().optional()
  });

  export type SemiFurnishedGoodsFormData = z.infer<typeof SemiFurnishedGoodsSchema>;

  // 📋 Component
  export default function SemiFurnishedGoodsForm({
    onSubmit,
    onCancel,
    defaultValues = {},
  }: {
    onSubmit: SubmitHandler<any>;
    onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
    defaultValues?: Partial<any>;
  }) {
    const form = useForm<any>({
      resolver: zodResolver(SemiFurnishedGoodsSchema),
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
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Item Name</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter item name" 
                      {...field}
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg transition-all duration-200"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Stage of Completion */}
            <FormField
              control={form.control}
              name="stage_of_completion"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Stage of Completion</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Welded, Assembled" 
                      {...field}
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg transition-all duration-200"
                    />
                  </FormControl>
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
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Unit of Measure</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg h-11 transition-all duration-200">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-lg border-gray-200">
                      <SelectItem value="PCS" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                          <span className="font-medium">PCS</span>
                          <span className="text-xs text-gray-500 ml-2">Pieces</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="KGS" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                          <span className="font-medium">KGS</span>
                          <span className="text-xs text-gray-500 ml-2">Kilograms</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="LTR" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                          <span className="font-medium">LTR</span>
                          <span className="text-xs text-gray-500 ml-2">Liters</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="MTR" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
                          <span className="font-medium">MTR</span>
                          <span className="text-xs text-gray-500 ml-2">Meters</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="BOX" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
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

            {/* Process Pending */}
            <FormField
              control={form.control}
              name="process_pending"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Process Pending</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., Painting, Testing" 
                      {...field}
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg transition-all duration-200"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Stock Item Dropdown */}
            <FormField
              control={form.control}
              name="is_stock_item"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Is Stock Item</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg h-11 transition-all duration-200">
                        <SelectValue placeholder="Select stock status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-lg border-gray-200">
                      <SelectItem value="Yes" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <Package className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-700">Yes</span>
                          <span className="text-xs text-gray-500 ml-2">Tracked in inventory</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="No" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <XCircle className="h-4 w-4 text-red-600" />
                          <span className="font-medium text-red-700">No</span>
                          <span className="text-xs text-gray-500 ml-2">Not tracked in inventory</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Batch Controlled Dropdown */}
            <FormField
              control={form.control}
              name="batch_controlled"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Batch Controlled</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg h-11 transition-all duration-200">
                        <SelectValue placeholder="Select batch control" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-lg border-gray-200">
                      <SelectItem value="Yes" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <Settings className="h-4 w-4 text-green-600" />
                          <span className="font-medium text-green-700">Yes</span>
                          <span className="text-xs text-gray-500 ml-2">Batch tracking enabled</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="No" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <XCircle className="h-4 w-4 text-red-600" />
                          <span className="font-medium text-red-700">No</span>
                          <span className="text-xs text-gray-500 ml-2">No batch tracking</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quality Check Required */}
            <FormField
              control={form.control}
              name="quality_check_required"
              render={({ field }) => (
                <FormItem className="space-y-2">
                  <FormLabel className="text-sm font-semibold text-gray-700 flex items-center space-x-2">
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Quality Check Required</span>
                  </FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={(val) => field.onChange(val)}
                    >
                      <SelectTrigger className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg h-11 transition-all duration-200">
                        <SelectValue placeholder="Select QC requirement" />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-gray-200">
                        <SelectItem value="Yes" className="py-2 cursor-pointer hover:bg-teal-50">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="h-4 w-4 text-blue-600" />
                            <span className="font-medium text-blue-700">Yes</span>
                            <span className="text-xs text-gray-500 ml-2">Quality check required</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="No" className="py-2 cursor-pointer hover:bg-teal-50">
                          <div className="flex items-center space-x-2">
                            <XCircle className="h-4 w-4 text-gray-600" />
                            <span className="font-medium text-gray-700">No</span>
                            <span className="text-xs text-gray-500 ml-2">No quality check needed</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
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
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>Category</span>
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg h-11 transition-all duration-200">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="rounded-lg border-gray-200">
                      <SelectItem value="A" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="h-4 w-4 text-teal-600" />
                          <span className="font-medium">Category A</span>
                          <span className="text-xs text-gray-500 ml-2">High priority</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="B" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                          <span className="font-medium">Category B</span>
                          <span className="text-xs text-gray-500 ml-2">Medium priority</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="C" className="py-2 cursor-pointer hover:bg-teal-50">
                        <div className="flex items-center space-x-2">
                          <span className="w-2 h-2 bg-teal-400 rounded-full"></span>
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
                    <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                    <span>HSN/SAC Code</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter HSN/SAC code" 
                      {...field}
                      className="border-gray-300 focus:border-teal-500 focus:ring-teal-500/20 rounded-lg transition-all duration-200"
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
              className="px-6 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white hover:from-teal-600 hover:to-cyan-700 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
            >
              <CirclePlus size={16} className="mr-2" />
              Add Semi Furnished Goods
            </Button>
          </div>
        </form>
      </Form>
    );
  }
