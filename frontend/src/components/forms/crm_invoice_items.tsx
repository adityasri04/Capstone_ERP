import { useEffect } from "react";
import { useForm } from "react-hook-form";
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
import { 
  Package, 
  Hash, 
  Layers, 
  Ruler, 
  DollarSign, 
  Calculator,
  Save,
  Loader2
} from "lucide-react";

const InvoiceItemFormSchema = z.object({
  item_name: z.string().min(1, "Item name is required"),
  hsn_code: z.string().min(1, "HSN Code is required"),
  quantity: z.coerce.number().min(0.01, "Quantity must be > 0"),
  unit: z.string().optional(),
  rate: z.coerce.number().min(0, "Rate must be >= 0"),
  amount: z.number().optional(),
  sgst: z.coerce.number().min(0).optional(),
  sgst_amount: z.number().optional(),
  cgst: z.coerce.number().min(0).optional(),
  cgst_amount: z.number().optional(),
  igst: z.coerce.number().min(0).optional(),
  igst_amount: z.number().optional(),
  grand_total: z.number().optional(),
});

type InvoiceItemFormValues = z.infer<typeof InvoiceItemFormSchema>;

export default function AddInvoiceItemForm({
  onSubmit,
  isLoading,
  defaultValues,
}: {
  onSubmit: (data: InvoiceItemFormValues) => void;
  isLoading?: boolean;
  defaultValues?: Partial<InvoiceItemFormValues>;
}) {
  const form = useForm<InvoiceItemFormValues>({
    resolver: zodResolver(InvoiceItemFormSchema),
    defaultValues: {
      item_name: defaultValues?.item_name || "",
      hsn_code: defaultValues?.hsn_code || "",
      quantity: defaultValues?.quantity || 1,
      unit: defaultValues?.unit || "",
      rate: defaultValues?.rate || 0,
      amount: 0,
      sgst: defaultValues?.sgst || 0,
      sgst_amount: 0,
      cgst: defaultValues?.cgst || 0,
      cgst_amount: 0,
      igst: defaultValues?.igst || 0,
      igst_amount: 0,
      grand_total: 0,
    },
  });

  // Auto calculations whenever fields change
  useEffect(() => {
    const subscription = form.watch((values) => {
      const quantity = values.quantity || 0;
      const rate = values.rate || 0;
      const sgst = values.sgst || 0;
      const cgst = values.cgst || 0;
      const igst = values.igst || 0;

      const amount = quantity * rate;
      const sgst_amount = (sgst / 100) * amount;
      const cgst_amount = (cgst / 100) * amount;
      const igst_amount = (igst / 100) * amount;
      const grand_total = amount + sgst_amount + cgst_amount + igst_amount;

      form.setValue("amount", amount, { shouldValidate: true });
      form.setValue("sgst_amount", sgst_amount, { shouldValidate: true });
      form.setValue("cgst_amount", cgst_amount, { shouldValidate: true });
      form.setValue("igst_amount", igst_amount, { shouldValidate: true });
      form.setValue("grand_total", grand_total, { shouldValidate: true });
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const watchedValues = form.watch();

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {/* Basic Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
              <p className="text-sm text-gray-600">Enter item identification details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Item Name */}
            <FormField
              name="item_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Package className="w-4 h-4 text-purple-600" />
                    <span>Item Name</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter item name" 
                      className="border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* HSN Code */}
            <FormField
              name="hsn_code"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Hash className="w-4 h-4 text-orange-600" />
                    <span>HSN Code</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="Enter HSN code" 
                      className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 font-mono"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Quantity */}
            <FormField
              name="quantity"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Layers className="w-4 h-4 text-green-600" />
                    <span>Quantity</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      step="0.01"
                      {...field} 
                      placeholder="Enter quantity" 
                      className="border-gray-300 focus:border-green-500 focus:ring-green-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Unit */}
            <FormField
              name="unit"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Ruler className="w-4 h-4 text-indigo-600" />
                    <span>Unit</span>
                  </FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="e.g., pcs, kg, meter" 
                      className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Pricing Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Pricing Details</h3>
              <p className="text-sm text-gray-600">Enter rate and view calculations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Rate */}
            <FormField
              name="rate"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <DollarSign className="w-4 h-4 text-blue-600" />
                    <span>Rate</span>
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                      <Input 
                        type="number" 
                        step="0.01"
                        {...field} 
                        placeholder="Enter rate per unit" 
                        className="pl-8 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount (Read-only) */}
            <FormField
              name="amount"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <Calculator className="w-4 h-4 text-green-600" />
                    <span>Amount</span>
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                      <Input 
                        {...field} 
                        value={watchedValues.amount?.toFixed(2) || "0.00"}
                        readOnly
                        className="pl-8 bg-green-50 border-green-300 text-green-700 font-semibold cursor-not-allowed"
                      />
                    </div>
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">Auto-calculated: Quantity × Rate</p>
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Tax Information Section - Commented but structured */}
        {/* <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-2 border-b border-gray-200">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Tax Information</h3>
              <p className="text-sm text-gray-600">GST percentages and calculations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField
              name="sgst"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <span>SGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} placeholder="0.00" />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">Amount: ₹{watchedValues.sgst_amount?.toFixed(2) || "0.00"}</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="cgst"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <span>CGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} placeholder="0.00" />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">Amount: ₹{watchedValues.cgst_amount?.toFixed(2) || "0.00"}</p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="igst"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center space-x-2 text-gray-700 font-medium">
                    <span>IGST (%)</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" {...field} placeholder="0.00" />
                  </FormControl>
                  <p className="text-xs text-gray-500 mt-1">Amount: ₹{watchedValues.igst_amount?.toFixed(2) || "0.00"}</p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div> */}

        {/* Grand Total Display */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
                <Calculator className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Grand Total (Including Tax)</p>
                <p className="text-3xl font-bold text-green-700">
                  ₹{watchedValues.grand_total?.toFixed(2) || "0.00"}
                </p>
              </div>
            </div>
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
                <Save className="w-4 h-4" />
                <span>{defaultValues ? "Update Item" : "Add Item"}</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}