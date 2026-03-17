import { MouseEventHandler, useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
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
import { CirclePlus, CheckCircle, Trash2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

// ✅ Zod Schema
const MaintenanceRecordSchema = z.object({
  maintenanceDate: z.string().min(1, "Maintenance Date is required"),
  maintenanceType: z.string().min(1, "Maintenance Type is required"),
  performedBy: z.string().min(1, "Performed By is required"),
  nextScheduledDate: z.string().min(1, "Next Scheduled Date is required"),
  downTime: z.string().min(1, "Down Time is required"),
  observations: z
    .array(
      z.object({
        text: z.string().min(1, "Observation is required"),
        status: z.string().min(1, "Status is required"),
      })
    )
    .optional(),
});

export default function MaintenanceLogsForm({
  onSubmit,
  onCancel,
  defaultValues = {},
  isEditMode = false,
}: {
  onSubmit: (data: any) => void;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  onDelete?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<any>;
  isEditMode?: boolean;
}) {
  const form = useForm<any>({
    resolver: zodResolver(MaintenanceRecordSchema),
    defaultValues: {
      maintenanceDate: "",
      maintenanceType: "",
      performedBy: "",
      nextScheduledDate: "",
      downTime: "",
      observations: [{ text: "", status: "normal" }],
      ...defaultValues,
    },
  });

  const { fields, append, update, remove } = useFieldArray({
    control: form.control,
    name: "observations",
  });

  // Track which observations have been approved
  const [approvedObservations, setApprovedObservations] = useState<Set<number>>(new Set());

  // Handle approve button click
  const handleApproveObservation = (index: number) => {
    // Mark this observation as approved
    setApprovedObservations(prev => new Set(prev).add(index));
    
    // Update the status to completed
    update(index, { 
      text: form.getValues(`observations.${index}.text`),
      status: "completed" 
    });
  };

  // Reset form when defaultValues change
  useEffect(() => {
    if (Object.keys(defaultValues).length > 0) {
      form.reset({
        maintenanceDate: "",
        maintenanceType: "",
        performedBy: "",
        nextScheduledDate: "",
        downTime: "",
        observations: [{ text: "", status: "normal" }],
        ...defaultValues,
      });

      // Initialize approved observations for existing completed entries
      const existingApproved = new Set<number>();
      if (defaultValues.observations) {
        defaultValues.observations.forEach((obs: any, index: number) => {
          if (obs.status === "completed") {
            existingApproved.add(index);
          }
        });
      }
      setApprovedObservations(existingApproved);
    }
  }, [defaultValues, form]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              {/* <div className="flex items-center space-x-2 text-sm text-gray-600 mb-1">
                <span>Machine Maintenance</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>Maintenance Logs</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>{isEditMode ? "Edit Log" : "Add Log"}</span>
              </div> */}
              <h1 className="text-3xl font-bold text-gray-900">{isEditMode ? "Edit Maintenance Log" : "Add Maintenance Log"}</h1>
              <p className="text-gray-600 mt-1">{isEditMode ? "Update maintenance log details and observations" : "Record new maintenance activity and observations"}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* === Main Information Section === */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Maintenance Information</h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="maintenanceDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Maintenance Date
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field} 
                            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="maintenanceType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Maintenance Type
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Preventive, Corrective, Breakdown" 
                            {...field} 
                            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="performedBy"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          Performed By
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Enter technician or team name" 
                            {...field} 
                            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="nextScheduledDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Next Scheduled Date
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            {...field} 
                            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="downTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Down Time
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., 2 hours, 30 minutes" 
                            {...field} 
                            className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  </div>
                </div>

                {/* === Observations Section === */}
                <div className="space-y-6 mt-8">
                  <div className="flex items-center space-x-2 mb-6">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Maintenance Observations</h2>
                  </div>

                  <div className="space-y-4">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className={`rounded-lg border-2 transition-all duration-200 ${
                        form.watch(`observations.${index}.status`) === "critical"
                          ? "bg-red-50 border-red-300 shadow-red-100"
                          : form.watch(`observations.${index}.status`) === "completed"
                          ? "bg-green-50 border-green-300 shadow-green-100"
                          : "bg-gray-50 border-gray-200"
                      } shadow-sm hover:shadow-md`}
                    >
                      <div className="p-4">
                        <div className="flex items-start gap-4">
                          {/* Observation Number Badge */}
                          <div className="flex-shrink-0 mt-7">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${
                              form.watch(`observations.${index}.status`) === "critical"
                                ? "bg-gradient-to-br from-red-500 to-red-600"
                                : form.watch(`observations.${index}.status`) === "completed"
                                ? "bg-gradient-to-br from-green-500 to-green-600"
                                : "bg-gradient-to-br from-blue-600 to-indigo-600"
                            }`}>
                              {index + 1}
                            </div>
                          </div>

                          {/* Observation Text Field */}
                          <FormField
                            control={form.control}
                            name={`observations.${index}.text`}
                            render={({ field }) => (
                              <FormItem className="flex-1">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                  Observation Details
                                </FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="Enter detailed observation notes..."
                                    {...field}
                                    className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {/* Status Field */}
                          <FormField
                            control={form.control}
                            name={`observations.${index}.status`}
                            render={({ field }) => (
                              <FormItem className="w-48">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Status
                                </FormLabel>
                                <Select
                                  onValueChange={field.onChange}
                                  value={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger className={`transition-colors ${
                                      form.watch(`observations.${index}.status`) === "critical"
                                        ? "border-red-300 bg-red-50 text-red-700 font-semibold"
                                        : form.watch(`observations.${index}.status`) === "completed"
                                        ? "border-green-300 bg-green-50 text-green-700 font-semibold"
                                        : "border-gray-300"
                                    }`}>
                                      <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="normal">
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                                        Normal
                                      </div>
                                    </SelectItem>
                                    <SelectItem value="critical">
                                      <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                        Critical
                                      </div>
                                    </SelectItem>
                                    {approvedObservations.has(index) && (
                                      <SelectItem value="completed">
                                        <div className="flex items-center gap-2">
                                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                          Completed
                                        </div>
                                      </SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {/* Action Buttons */}
                          <div className="flex gap-2 mt-7">
                            <Button
                              type="button"
                              onClick={() => handleApproveObservation(index)}
                              disabled={form.watch(`observations.${index}.status`) === "completed"}
                              className={`transition-all duration-200 ${
                                form.watch(`observations.${index}.status`) === "completed"
                                  ? "bg-green-600 text-white cursor-not-allowed opacity-75"
                                  : "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md hover:shadow-lg"
                              }`}
                              size="sm"
                            >
                              <CheckCircle size={16} className="mr-1" />
                              {form.watch(`observations.${index}.status`) === "completed" ? "Completed" : "Approve"}
                            </Button>

                            {fields.length > 1 && (
                              <Button
                                type="button"
                                onClick={() => remove(index)}
                                variant="outline"
                                size="sm"
                                className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                              >
                                <Trash2 size={16} />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}

                    <Button
                      type="button"
                      onClick={() => append({ text: "", status: "normal" })}
                      className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white w-full mt-4 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <CirclePlus size={18} className="mr-2" />
                      Add New Observation
                    </Button>
                  </div>
                </div>

                {/* === Form Action Buttons === */}
                <div className="flex justify-end gap-4 pt-8 border-t border-gray-200 mt-8">
                  <Button 
                    type="button" 
                    onClick={onCancel} 
                    variant="outline"
                    className="px-8 py-3 border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-colors rounded-lg font-semibold"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-200 rounded-lg font-semibold"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {isEditMode ? "Update Maintenance Log" : "Save Maintenance Log"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
