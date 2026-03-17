import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2, Search as LucideSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Combobox } from "@headlessui/react";
import { useEffect, useState } from "react";
import { getItemMasterItemsForSearch, getAllStepsForProductionForm, getActivitiesByStepForProductionForm } from "@/lib/api";
import { toast } from "sonner";

// Updated Zod Schema - step_name now comes from dropdown
const ProductionSchema = z.object({
  plan_name: z.string().min(1, "Plan name is required"),
  step_name: z.string().min(1, "Step name is required"), // This will come from the dropdown
  step_order: z.coerce.number().int().min(1, "Step order must be at least 1"),
  inhouse: z.enum(["Yes", "No"], {
    required_error: "Please select a location type",
  }),
  parameter_qty: z.coerce.number().int().min(1, "Quantity must be at least 1"),
  uom: z.string().min(1, "Unit of measure is required"),
  inhouse_location_area_operator_name: z.string().optional(),
  inhouse_start_date: z.string().optional(),
  inhouse_end_date: z.string().optional(),
  wo_number: z.string().optional(),
  mat_dispatch_date: z.string().optional(),
  contractor_name: z.string().optional(),
  mat_received_date: z.string().optional(),
  wo_date: z.string().optional(),
  // Parameters will be auto-populated from activities
  parameters: z.array(
    z.object({
      param_name: z.string().min(1, "Parameter name is required"),
      param_value: z.string().optional(),
      production_parameter_type: z.enum(["step", "stage_input", "stage_output"]),
      check_box: z.enum(["Yes", "No"]).default("No"),
    })
  ),
  stageInputs: z.array(
    z.object({
      material_name: z.string().min(1, "Material name is required"),
    })
  ),
  stageOutputs: z.array(
    z.object({
      material_name: z.string().min(1, "Material name is required"),
    })
  ),
});

export type ProductionFormValues = z.infer<typeof ProductionSchema>;

interface ProdPlanStepsProps {
  onSubmit: (data: ProductionFormValues) => void;
  onCancel?: () => void;
  isLoading?: boolean;
  initialData?: Partial<ProductionFormValues>;
  productName?: string;
}

export default function ProdPlanSteps({
  onSubmit,
  onCancel,
  isLoading,
  initialData,
  productName,
}: ProdPlanStepsProps) {
  const [itemMasterItems, setItemMasterItems] = useState<any[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [outputQuery, setOutputQuery] = useState("");
  
  // States for activity module integration
  const [availableSteps, setAvailableSteps] = useState<string[]>([]);
  const [loadingSteps, setLoadingSteps] = useState(false);
  const [loadingActivities, setLoadingActivities] = useState(false);
  
  useEffect(() => {
    // Fetch item master items when component mounts
    const fetchItems = async () => {
      try {
        const items = await getItemMasterItemsForSearch();
        setItemMasterItems(items || []);
      } catch (error) {
        console.error("Failed to fetch item master items:", error);
      }
    };
    
    fetchItems();
  }, []);

  // Fetch available steps from activity module
  useEffect(() => {
    const fetchSteps = async () => {
      setLoadingSteps(true);
      try {
        const steps = await getAllStepsForProductionForm();
        setAvailableSteps(steps || []);
      } catch (error) {
        console.error("Failed to fetch steps:", error);
        toast.error("Failed to load activity steps");
      } finally {
        setLoadingSteps(false);
      }
    };
    
    fetchSteps();
  }, []);
  
  const form = useForm<ProductionFormValues>({
    resolver: zodResolver(ProductionSchema),
    defaultValues: {
      plan_name: initialData?.plan_name || `Production Plan for ${productName || "Product"}`,
      step_name: initialData?.step_name || "",
      step_order: initialData?.step_order || 1,
      inhouse: initialData?.inhouse || "Yes",
      parameter_qty: initialData?.parameter_qty || undefined,
      uom: initialData?.uom || "",
      inhouse_location_area_operator_name: initialData?.inhouse_location_area_operator_name || "",
      inhouse_start_date: initialData?.inhouse_start_date || "",
      inhouse_end_date: initialData?.inhouse_end_date || "",
      wo_number: initialData?.wo_number || "",
      mat_dispatch_date: initialData?.mat_dispatch_date || "",
      contractor_name: initialData?.contractor_name || "",
      mat_received_date: initialData?.mat_received_date || "",
      wo_date: initialData?.wo_date || "",
      parameters: initialData?.parameters || [],
      stageInputs: initialData?.stageInputs || [{ material_name: "" }],
      stageOutputs: initialData?.stageOutputs || [{ material_name: "" }],
    },
  });

  const {
    fields: paramFields,
    append: appendParam,
    remove: removeParam,
    replace: replaceParams,
  } = useFieldArray({ control: form.control, name: "parameters" });

  const {
    fields: stageInputFields,
    append: appendStageInput,
    remove: removeStageInput,
  } = useFieldArray({ control: form.control, name: "stageInputs" });

  const {
    fields: stageOutputFields,
    append: appendStageOutput,
    remove: removeStageOutput,
  } = useFieldArray({ control: form.control, name: "stageOutputs" });

  const inhouse = form.watch("inhouse");
  const selectedStepName = form.watch("step_name");
  
  // Fetch activities when a step is selected
  useEffect(() => {
    const fetchActivities = async () => {
      if (!selectedStepName) {
        // Clear production parameters if no step is selected
        const currentParams = form.getValues("parameters");
        const nonStepParams = currentParams.filter(p => p.production_parameter_type !== "step");
        replaceParams(nonStepParams);
        return;
      }

      setLoadingActivities(true);
      try {
        const activities = await getActivitiesByStepForProductionForm(selectedStepName);
        
        // Get existing non-step parameters
        const currentParams = form.getValues("parameters");
        const nonStepParams = currentParams.filter(p => p.production_parameter_type !== "step");
        
        // Convert activities to production parameters
        const activityParams = (activities || []).map((activity: any) => ({
          param_name: activity.activity_name,
          param_value: "", // Empty value for production parameters
          production_parameter_type: "step" as const,
          check_box: "No" as const,
        }));
        
        // Combine non-step parameters with new activity parameters
        replaceParams([...activityParams, ...nonStepParams]);
        
        toast.success(`Loaded ${activityParams.length} activities from ${selectedStepName}`);
      } catch (error) {
        console.error("Failed to fetch activities:", error);
        toast.error("Failed to load activities for selected step");
      } finally {
        setLoadingActivities(false);
      }
    };
    
    fetchActivities();
  }, [selectedStepName]);
  
  // Filter items based on search queries
  const filteredInputItems = inputQuery === ""
    ? itemMasterItems
    : itemMasterItems.filter((item) =>
        item.item_name?.toLowerCase().includes(inputQuery.toLowerCase())
      );
      
  const filteredOutputItems = outputQuery === ""
    ? itemMasterItems
    : itemMasterItems.filter((item) =>
        item.item_name?.toLowerCase().includes(outputQuery.toLowerCase())
      );

  // Separate production parameters by type
  const productionParams = paramFields.filter((_, index) => 
    form.getValues(`parameters.${index}.production_parameter_type`) === "step"
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 p-6 border rounded-lg">
        {/* Plan Name */}
        <FormField
          name="plan_name"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Plan Name *</FormLabel>
              <FormControl>
                <Input {...field} placeholder={`Production Plan for ${productName || "Product"}`} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Section Name Dropdown and Step Order */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            name="step_name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Section Name (from Activity Module) *</FormLabel>
                <FormControl>
                  <select 
                    {...field} 
                    className="border p-2 rounded w-full"
                    disabled={loadingSteps || loadingActivities}
                  >
                    <option value="">-- Select a step --</option>
                    {availableSteps.map((step) => (
                      <option key={step} value={step}>
                        {step}
                      </option>
                    ))}
                  </select>
                </FormControl>
                <FormMessage />
                <p className="text-xs text-gray-500 mt-1">
                  Section name comes from the Activity module. Activities will be auto-loaded when selected.
                </p>
              </FormItem>
            )}
          />
          <FormField
            name="step_order"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Step Order *</FormLabel>
                <FormControl>
                  <Input {...field} type="number" min="1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Display Production Parameters when step is selected */}
        {selectedStepName && productionParams.length > 0 && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2 mb-3">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="text-md font-semibold text-blue-900">
                Production Parameters (Auto-loaded from {selectedStepName})
              </h3>
            </div>
            <div className="space-y-2">
              {paramFields.map((field, index) => {
                const paramType = form.getValues(`parameters.${index}.production_parameter_type`);
                if (paramType !== "step") return null;
                
                return (
                  <div key={field.id} className="flex items-center gap-2 bg-white p-3 rounded border border-blue-200">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-700 font-semibold text-sm">{index + 1}</span>
                    </div>
                    <div className="flex-1">
                      <Input
                        value={form.getValues(`parameters.${index}.param_name`)}
                        readOnly
                        className="bg-gray-50 border-gray-200"
                      />
                    </div>
                    <span className="text-xs text-gray-500 px-2 whitespace-nowrap">
                      (Activity)
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove production parameter"
                      onClick={() => removeParam(index)}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-blue-600 mt-3 italic">
              ℹ️ These activities are automatically loaded from the selected step in the Activity module
            </p>
          </div>
        )}

        {loadingActivities && (
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2">
              <svg className="animate-spin h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-sm text-blue-600">Loading activities...</p>
            </div>
          </div>
        )}

        {/* Quantity & UOM */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            name="parameter_qty"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantity *</FormLabel>
                <FormControl>
                  <Input {...field} type="number" min="1" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="uom"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit of Measure *</FormLabel>
                <FormControl>
                  <Input {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Location Type */}
        <FormField
          name="inhouse"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location Type *</FormLabel>
              <FormControl>
                <select {...field} className="border p-2 rounded w-full">
                  <option value="Yes">In-house</option>
                  <option value="No">External</option>
                </select>
              </FormControl>
            </FormItem>
          )}
        />

        {/* Conditional Fields */}
        {inhouse === "Yes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              name="inhouse_location_area_operator_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location/Area/Operator</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="inhouse_start_date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="inhouse_end_date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        )}

        {inhouse === "No" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              name="wo_number"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>WO Number</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="wo_date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>WO Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="mat_dispatch_date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Material Dispatch Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="contractor_name"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contractor Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              name="mat_received_date"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Material Receive Date</FormLabel>
                  <FormControl>
                    <Input {...field} type="date" />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        )}

        {/* Stage Input Parameters */}
        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold mb-2">Stage Input Parameters</h2>
          <p className="text-sm text-gray-600 mb-4">Define input parameters with values</p>
          {paramFields.map((field, index) => {
            const paramType = form.getValues(`parameters.${index}.production_parameter_type`);
            if (paramType !== "stage_input") return null;
            
            return (
              <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 items-end">
                <FormField
                  name={`parameters.${index}.param_name`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parameter Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  name={`parameters.${index}.param_value`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parameter Value</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="button" variant="ghost" onClick={() => removeParam(index)}>
                  <Trash2 size={16} />
                </Button>
              </div>
            );
          })}
          <Button
            type="button"
            variant="outline"
            onClick={() => appendParam({ 
              param_name: "", 
              param_value: "", 
              production_parameter_type: "stage_input", 
              check_box: "No" 
            })}
            className="mt-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Stage Input Parameter
          </Button>
        </div>

        {/* Stage Output Parameters */}
        <div className="border-t pt-6">
          <h2 className="text-lg font-semibold mb-2">Stage Output Parameters</h2>
          <p className="text-sm text-gray-600 mb-4">Define output parameters with values</p>
          {paramFields.map((field, index) => {
            const paramType = form.getValues(`parameters.${index}.production_parameter_type`);
            if (paramType !== "stage_output") return null;
            
            return (
              <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 items-end">
                <FormField
                  name={`parameters.${index}.param_name`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parameter Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  name={`parameters.${index}.param_value`}
                  control={form.control}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Parameter Value</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="button" variant="ghost" onClick={() => removeParam(index)}>
                  <Trash2 size={16} />
                </Button>
              </div>
            );
          })}
          <Button
            type="button"
            variant="outline"
            onClick={() => appendParam({ 
              param_name: "", 
              param_value: "", 
              production_parameter_type: "stage_output", 
              check_box: "No" 
            })}
            className="mt-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Stage Output Parameter
          </Button>
        </div>

        {/* Stage Inputs Section with Searchable Input */}
        <div>
          <h2 className="text-lg font-semibold mt-8 mb-2">Stage Inputs (Raw Materials)</h2>
          {stageInputFields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 items-end">
              <FormField
                name={`stageInputs.${index}.material_name`}
                control={form.control}
                render={({ field: formField }) => (
                  <FormItem className="relative col-span-2">
                    <FormLabel>Material</FormLabel>
                    <FormControl>
                      <Combobox
                        value={formField.value}
                        onChange={formField.onChange}
                      >
                        <div className="relative">
                          <div className="relative w-full cursor-default overflow-hidden rounded-lg border bg-white text-left shadow-md focus:outline-none sm:text-sm">
                            <Combobox.Input
                              className="w-full border-none py-2 pl-9 pr-2 text-sm leading-5 text-gray-900 focus:ring-0"
                              onChange={(event) => setInputQuery(event.target.value)}
                              displayValue={(value: string) => value}
                              placeholder="Search item master..."
                            />
                            <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
                              <LucideSearch className="w-4 h-4 text-gray-400" />
                            </div>
                          </div>
                          {filteredInputItems.length > 0 && (
                            <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {filteredInputItems.map((item) => (
                                <Combobox.Option
                                  key={item.item_id}
                                  value={item.item_name}
                                  className={({ active }) =>
                                    `relative cursor-default select-none py-2 pl-10 pr-4 ${active ? "bg-blue-600 text-white" : "text-gray-900"}`
                                  }
                                >
                                  <div>
                                    <div className="font-medium">{item.item_name}</div>
                                    <div className="text-xs text-gray-500 truncate">
                                      {item.item_code} {item.specification ? `- ${item.specification}` : ''}
                                    </div>
                                  </div>
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          )}
                        </div>
                      </Combobox>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="button" variant="ghost" onClick={() => removeStageInput(index)}>
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => appendStageInput({ material_name: "" })}
            className="mt-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Stage Input
          </Button>
        </div>

        {/* Stage Outputs Section */}
        <div>
          <h2 className="text-lg font-semibold mt-8 mb-2">Stage Outputs</h2>
          {stageOutputFields.map((field, index) => (
            <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2 items-end">
              <FormField
                name={`stageOutputs.${index}.material_name`}
                control={form.control}
                render={({ field: formField }) => (
                  <FormItem className="relative col-span-2">
                    <FormLabel>Material</FormLabel>
                    <FormControl>
                      <Combobox
                        value={formField.value}
                        onChange={formField.onChange}
                      >
                        <div className="relative">
                          <div className="relative w-full cursor-default overflow-hidden rounded-lg border bg-white text-left shadow-md focus:outline-none sm:text-sm">
                            <Combobox.Input
                              className="w-full border-none py-2 pl-9 pr-2 text-sm leading-5 text-gray-900 focus:ring-0"
                              onChange={(event) => setOutputQuery(event.target.value)}
                              displayValue={(value: string) => value}
                              placeholder="Search item master..."
                            />
                            <div className="absolute inset-y-0 left-0 flex items-center pl-2 pointer-events-none">
                              <LucideSearch className="w-4 h-4 text-gray-400" />
                            </div>
                          </div>
                          {filteredOutputItems.length > 0 && (
                            <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                              {filteredOutputItems.map((item) => (
                                <Combobox.Option
                                  key={item.item_id}
                                  value={item.item_name}
                                  className={({ active }) =>
                                    `relative cursor-default select-none py-2 pl-10 pr-4 ${active ? "bg-blue-600 text-white" : "text-gray-900"}`
                                  }
                                >
                                  <div>
                                    <div className="font-medium">{item.item_name}</div>
                                    <div className="text-xs text-gray-500 truncate">
                                      {item.item_code} {item.specification ? `- ${item.specification}` : ''}
                                    </div>
                                  </div>
                                </Combobox.Option>
                              ))}
                            </Combobox.Options>
                          )}
                        </div>
                      </Combobox>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="button" variant="ghost" onClick={() => removeStageOutput(index)}>
                <Trash2 size={16} />
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            onClick={() => appendStageOutput({ material_name: "" })}
            className="mt-2"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Stage Output
          </Button>
        </div>

        {/* Submit & Cancel */}
        <div className="flex justify-between">
          <Button type="submit" disabled={isLoading} className="bg-blue-600 text-white">
            {isLoading ? "Submitting..." : "Submit"}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}