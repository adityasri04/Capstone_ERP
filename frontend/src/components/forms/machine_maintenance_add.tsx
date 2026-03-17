import { MouseEventHandler, useEffect } from "react";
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
import { CirclePlus, Settings, Calendar, Package, Info } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

// 1️⃣ Zod Schema
const MachineDetailsSchema = z.object({
  machineID: z.string().min(1, "Machine ID is required"),
  name: z.string().min(1, "Machine name is required"),
  type: z.string().min(1, "Type is required"),
  modelNo: z.string().optional(),
  hsnNo: z.string().optional(),
  itemCode: z.string().optional(),
  specifications: z.string().optional(),
  criticalityLevel: z.string().min(1, "Criticality level is required"),
  installationDate: z.string().optional(),
  warrantyExpiryDate: z.string().optional(),
});

export type MachineDetailsFormData = z.infer<typeof MachineDetailsSchema>;

export default function MachineMaintenanceForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<MachineDetailsFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<MachineDetailsFormData>;
}) {
  const form = useForm<MachineDetailsFormData>({
    resolver: zodResolver(MachineDetailsSchema),
    defaultValues,
  });

  // Reset form when defaultValues change (for edit mode)
  useEffect(() => {
    if (Object.keys(defaultValues).length > 0) {
      form.reset(defaultValues);
    }
  }, [defaultValues, form]);

  const machineTypes = [
    "Raw Material",
    "Packing Material",
    "Finished Goods",
    "Packed Goods",
    "Standard Goods",
    "Internal Consumables",
    "Sub Assembly Goods",
    "Semi Furnished Goods",
  ];

  const criticalityLevels = ["High", "Medium", "Low"];

  return (
    <div className="space-y-8">
      {/* Form Header */}
      <div className="border-b border-gray-200 pb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Machine Details</h2>
            <p className="text-gray-600 mt-1">Enter the machine information and specifications</p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Information Section */}
          <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-6 border border-cyan-200">
            <div className="flex items-center space-x-2 mb-6">
              <Info className="w-5 h-5 text-cyan-600" />
              <h3 className="text-lg font-semibold text-cyan-800">Basic Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Machine ID */}
              <FormField
                control={form.control}
                name="machineID"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Machine ID *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Machine ID" 
                        className="border-gray-300 focus:border-cyan-500 focus:ring-cyan-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Machine Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Machine Name *</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Machine Name" 
                        className="border-gray-300 focus:border-cyan-500 focus:ring-cyan-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Type Dropdown */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Machine Type *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-gray-300 focus:border-cyan-500 focus:ring-cyan-500">
                          <SelectValue placeholder="Select Machine Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {machineTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Technical Specifications Section */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
            <div className="flex items-center space-x-2 mb-6">
              <Package className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-blue-800">Technical Specifications</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Model Number */}
              <FormField
                control={form.control}
                name="modelNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Model Number</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Model Number" 
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* HSN Number */}
              <FormField
                control={form.control}
                name="hsnNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">HSN Number</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter HSN Number" 
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Item Code */}
              <FormField
                control={form.control}
                name="itemCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Item Code</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Item Code" 
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Specifications */}
              <FormField
                control={form.control}
                name="specifications"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel className="text-gray-700 font-medium">Specifications</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Enter Technical Specifications" 
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Criticality Level Dropdown */}
              <FormField
                control={form.control}
                name="criticalityLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Criticality Level *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                          <SelectValue placeholder="Select Criticality Level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {criticalityLevels.map((level) => (
                          <SelectItem key={level} value={level}>
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${
                                level === 'High' ? 'bg-red-500' : 
                                level === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                              }`} />
                              <span>{level}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Date Information Section */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 border border-indigo-200">
            <div className="flex items-center space-x-2 mb-6">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-semibold text-indigo-800">Installation & Warranty</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Installation Date */}
              <FormField
                control={form.control}
                name="installationDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Installation Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Warranty Expiry Date */}
              <FormField
                control={form.control}
                name="warrantyExpiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 font-medium">Warranty Expiry Date</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
            <Button 
              onClick={onCancel} 
              variant="outline"
              className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white hover:from-cyan-700 hover:to-blue-700 shadow-lg"
            >
              <CirclePlus size={16} className="mr-2" />
              Add Machine
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
