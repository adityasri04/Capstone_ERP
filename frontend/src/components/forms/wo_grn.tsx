import { useState } from "react";
import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "react-query";
import { createWorkorderGRN, updateGrn } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const GRNItemSchema = z.object({
  item_id: z.number().optional(),
  item_name: z.string().min(1, "Item name is required"),
  ordered_qty: z.coerce.number().min(0, "Ordered quantity cannot be negative"),
  received_qty: z.coerce.number().min(0, "Received quantity cannot be negative"),
  accepted_qty: z.coerce.number().min(0, "Accepted quantity cannot be negative"),
});

const GRNSchema = z.object({
  grn_number: z.string().optional(),
  grn_date: z.string().min(1, "GRN date is required"),
  remarks: z.string().optional(),
  status: z.enum(["Accepted", "Rejected"]).default("Accepted"),
  items: z.array(GRNItemSchema).min(1, "At least one item is required"),
});

type GRNFormValues = z.infer<typeof GRNSchema>;

export default function WorkorderInfoCloseDialog({
  isOpen,
  onClose,
  woId,
  woNumber,
  stageOutputItems = [],
  defaultValues = null,
  isEditMode = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  woId?: number;
  woNumber?: string;
  stageOutputItems?: any[];
  defaultValues?: any;
  isEditMode?: boolean;
}) {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Initialize items for the form - use stage output items as default items
  const initialItems = defaultValues?.items && defaultValues.items.length > 0
    ? defaultValues.items
    : stageOutputItems.length > 0 
      ? stageOutputItems.map((item) => ({
          item_name: item.item_name,
          ordered_qty: 0,
          received_qty: 0,
          accepted_qty: 0,
        }))
      : [{ item_name: "", ordered_qty: 0, received_qty: 0, accepted_qty: 0 }];
    
  // Define form with default values
  const form = useForm<GRNFormValues>({
    resolver: zodResolver(GRNSchema),
    defaultValues: {
      grn_number: defaultValues?.grn_number || "",
      grn_date: defaultValues?.grn_date 
        ? new Date(defaultValues.grn_date).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0],
      remarks: defaultValues?.remarks || "",
      status: defaultValues?.status || "Accepted",
      items: initialItems,
    },
  });

  // Field array for dynamic items management
  const { fields, append, remove } = useFieldArray({
    name: "items",
    control: form.control
  });

  // Create GRN mutation
  const createMutation = useMutation({
    mutationFn: createWorkorderGRN,
    onSuccess: () => {
      queryClient.invalidateQueries(['workorder-details', woId]);
      toast.success("GRN created successfully");
      onClose();
      setIsSubmitting(false);
    },
    onError: (error: any) => {
      console.error("Error creating GRN:", error);
      toast.error(`Failed to create GRN: ${error.message || 'Unknown error'}`);
      setIsSubmitting(false);
    },
  });

  // Update GRN mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateGrn(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workorder-details', woId]);
      toast.success("GRN updated successfully");
      onClose();
      setIsSubmitting(false);
    },
    onError: (error: any) => {
      console.error("Error updating GRN:", error);
      toast.error(`Failed to update GRN: ${error.message || 'Unknown error'}`);
      setIsSubmitting(false);
    },
  });

  const onSubmit: SubmitHandler<GRNFormValues> = (data) => {
    setIsSubmitting(true);
    
    // Validate that at least one item has quantities greater than 0
    const hasValidItems = data.items.some(
      item => item.ordered_qty > 0 || item.received_qty > 0 || item.accepted_qty > 0
    );
    
    if (!hasValidItems) {
      toast.error("At least one item must have quantities greater than zero");
      setIsSubmitting(false);
      return;
    }
    
    if (isEditMode && defaultValues?.grn_id) {
      // Update existing GRN with items
      updateMutation.mutate({
        id: defaultValues.grn_id,
        data: {
          grn_date: data.grn_date,
          remarks: data.remarks,
          status: data.status,
          items: data.items
        }
      });
    } else {
      // Validate required fields
      if (!woId || !woNumber) {
        toast.error("Work order ID and number are required");
        setIsSubmitting(false);
        return;
      }

      // Create new GRN with items
      const grnData = {
        wo_id: woId,
        wo_number: woNumber,
        grn_number: data.grn_number || undefined, // Let backend generate if not provided
        grn_date: data.grn_date,
        remarks: data.remarks || null,
        status: data.status,
        items: data.items.filter(item => item.item_name.trim() !== "") // Filter out empty items
      };
      
      createMutation.mutate(grnData);
    }
  };

  // Helper function to add a new empty item
  const addNewItem = () => {
    append({ item_name: "", ordered_qty: 0, received_qty: 0, accepted_qty: 0 });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>{isEditMode ? "Edit GRN" : "Create GRN and Close Work Order"}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* SECTION 1: GRN Details */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-medium">GRN Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* GRN Number (read-only in edit mode) */}
                  <FormField
                    control={form.control}
                    name="grn_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GRN Number</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            placeholder="Auto-generated if left empty" 
                            disabled={isEditMode} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* GRN Date */}
                  <FormField
                    control={form.control}
                    name="grn_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GRN Date*</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Status */}
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Accepted">Accepted</SelectItem>
                            <SelectItem value="Rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Remarks */}
                  <FormField
                    control={form.control}
                    name="remarks"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2">
                        <FormLabel>Remarks</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Enter remarks (optional)" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
            
            {/* SECTION 2: GRN Items */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-medium">Items</CardTitle>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={addNewItem}
                  className="flex items-center"
                >
                  <PlusCircle className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Item Name
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                          Ordered Qty
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                          Received Qty
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">
                          Accepted Qty
                        </th>
                        <th className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {fields.map((field, index) => (
                        <tr key={field.id}>
                          <td className="px-3 py-4">
                            <FormField
                              control={form.control}
                              name={`items.${index}.item_name`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input {...field} placeholder="Enter item name" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </td>
                          <td className="px-3 py-4">
                            <FormField
                              control={form.control}
                              name={`items.${index}.ordered_qty`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      {...field} 
                                      min="0"
                                      step="0.01"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </td>
                          <td className="px-3 py-4">
                            <FormField
                              control={form.control}
                              name={`items.${index}.received_qty`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      {...field} 
                                      min="0"
                                      step="0.01"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </td>
                          <td className="px-3 py-4">
                            <FormField
                              control={form.control}
                              name={`items.${index}.accepted_qty`}
                              render={({ field }) => (
                                <FormItem>
                                  <FormControl>
                                    <Input 
                                      type="number" 
                                      {...field} 
                                      min="0"
                                      step="0.01"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </td>
                          <td className="px-3 py-4 text-center">
                            {fields.length > 1 && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => remove(index)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose} 
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? "Updating..." : "Create GRN & Close WO"}
                  </>
                ) : (
                  isEditMode ? "Update GRN" : "Create GRN & Close WO"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}