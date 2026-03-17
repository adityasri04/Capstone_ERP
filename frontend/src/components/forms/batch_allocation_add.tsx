import { useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "../ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { CirclePlus } from "lucide-react";

// 1. Zod Schema
const QuantitySchema = z.object({
  inventoryId: z.number().min(1, "Please select a batch"),
  selfBatchNo: z.string().min(1, "Batch number is required"),
  availableQuantity: z.number().nonnegative(),
  allocatedQuantity: z.number().positive("Allocated quantity must be greater than 0"),
  remainingQuantity: z.number().nonnegative(),
});

type QuantityFormData = z.infer<typeof QuantitySchema>;

interface BatchInfo {
  inventory_id: number;
  self_batch_no: string;
  inward_date: string;
  supplier_name: string;
  supplier_batch_no: string;
  inward_quantity: number;
  used_quantity: number;
  disposed_quantity: number;
  recovery_quantity: number;
  gross_quantity: number;
  already_allocated_qty: number;
  available_for_allocation: number;
}

interface QuantityFormProps {
  batches: BatchInfo[];
  onSubmit: (data: QuantityFormData) => void;
  onCancel: () => void;
  defaultValues?: {  // ✅ Add this
    inventoryId?: number;
    selfBatchNo?: string;
    allocatedQuantity?: number;
    availableQuantity?: number;
    remainingQuantity?: number;
  };
}

// 2. Component
export default function QuantityForm({ batches, onSubmit, onCancel, defaultValues }: QuantityFormProps) {
  console.log("QuantityForm loaded with batches:", batches);
  
  const form = useForm<QuantityFormData>({
    resolver: zodResolver(QuantitySchema),
    defaultValues: defaultValues || {  // ✅ Use provided defaults or fallback
    inventoryId: 0,
    selfBatchNo: "",
    availableQuantity: 0,
    allocatedQuantity: 0,
    remainingQuantity: 0,
    },
  });

  useEffect(() => {
  if (defaultValues) {
    form.reset(defaultValues);
  }
}, [defaultValues, form]);

  // Watch allocatedQuantity and selected batch to update remainingQuantity
  const allocatedQuantity = form.watch("allocatedQuantity");
  const selectedInventoryId = form.watch("inventoryId");
  const selectedBatch = batches.find(batch => batch.inventory_id === selectedInventoryId);

  useEffect(() => {
    console.log("useEffect triggered - selectedInventoryId:", selectedInventoryId, "allocatedQuantity:", allocatedQuantity);
    
    if (selectedBatch) {
      console.log("Batch selected:", selectedBatch);
      const availableQty = Number(selectedBatch.available_for_allocation);
      const allocatedQty = Number(allocatedQuantity) || 0;
      const remaining = Math.max(0, availableQty - allocatedQty);
      
      console.log(`Math calculation: Available(${availableQty}) - Allocated(${allocatedQty}) = Remaining(${remaining})`);
      
      form.setValue("availableQuantity", availableQty);
      form.setValue("selfBatchNo", selectedBatch.self_batch_no);
      form.setValue("remainingQuantity", remaining);
    } else {
      // Reset values when no batch is selected
      console.log("No batch selected, resetting values");
      form.setValue("availableQuantity", 0);
      form.setValue("selfBatchNo", "");
      form.setValue("remainingQuantity", 0);
    }
  }, [selectedInventoryId, allocatedQuantity, selectedBatch, form]);

  const handleSubmit: SubmitHandler<QuantityFormData> = (data) => {
    console.log("Form handleSubmit called with data:", data);
    
    // Validate that a batch is selected and allocated quantity is greater than 0
    if (data.inventoryId <= 0) {
      console.log("Validation failed: No batch selected");
      form.setError("inventoryId", { 
        type: "manual", 
        message: "Please select a batch" 
      });
      return;
    }
    
    if (data.allocatedQuantity <= 0) {
      console.log("Validation failed: Allocated quantity is 0 or negative");
      form.setError("allocatedQuantity", { 
        type: "manual", 
        message: "Allocated quantity must be greater than 0" 
      });
      return;
    }

    // Check if allocated quantity exceeds available quantity
    const selectedBatch = batches.find(batch => batch.inventory_id === data.inventoryId);
    if (selectedBatch && data.allocatedQuantity > selectedBatch.available_for_allocation) {
      console.log("Validation failed: Allocated quantity exceeds available");
      form.setError("allocatedQuantity", { 
        type: "manual", 
        message: `Cannot allocate more than available quantity (${selectedBatch.available_for_allocation})` 
      });
      return;
    }

    console.log("Form validation passed, calling onSubmit");
    onSubmit(data);
  };

  return (
    <Form {...form}>
      <form className="space-y-6">
        <div className="grid grid-cols-2 gap-x-12 gap-y-4 pr-24">
          {/* Batch Selection */}
          <FormField
            control={form.control}
            name="inventoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Select Batch</FormLabel>
                <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder={batches.length === 0 ? "No batches available" : "Select a batch"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {batches.length === 0 ? (
                      <SelectItem value="0" disabled>
                        No batches available
                      </SelectItem>
                    ) : (
                      batches.map((batch) => (
                        <SelectItem key={batch.inventory_id} value={batch.inventory_id.toString()}>
                          {`${batch.self_batch_no || 'No Batch'} - ${batch.supplier_name || 'No Supplier'} (Available: ${batch.available_for_allocation})`}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Available Quantity */}
          <FormField
            control={form.control}
            name="availableQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Available Quantity</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    value={selectedBatch ? Number(selectedBatch.available_for_allocation) : 0} 
                    readOnly 
                    className="bg-gray-100" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Allocated Quantity */}
          <FormField
            control={form.control}
            name="allocatedQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Allocated Quantity</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    {...field}
                    value={field.value || ""}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value) || 0;
                      field.onChange(value);
                    }}
                    min={0}
                    max={selectedBatch?.available_for_allocation || 0}
                    step="0.01"
                    placeholder={selectedBatch ? `Max: ${selectedBatch.available_for_allocation}` : "Enter quantity"}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Remaining Quantity */}
          <FormField
            control={form.control}
            name="remainingQuantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Remaining Quantity</FormLabel>
                <FormControl>
                  <Input 
                    {...field} 
                    value={selectedBatch ? Math.max(0, Number(selectedBatch.available_for_allocation) - (allocatedQuantity || 0)) : 0} 
                    readOnly 
                    className="bg-gray-100" 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Action Buttons */}
        <div className="pt-6 flex gap-4">
          <Button 
            type="button" 
            className="bg-blue-600 text-white"
            onClick={() => {
              console.log("Save Allocation button clicked");
              console.log("Form values:", form.getValues());
              console.log("Form errors:", form.formState.errors);
              
              // Manually trigger form submission
              form.handleSubmit(handleSubmit)();
            }}
          >
            <CirclePlus size={16} className="mr-2" />
            Save Allocation
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </form>
    </Form>
  );
}
