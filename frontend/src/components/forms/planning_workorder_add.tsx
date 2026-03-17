import { MouseEventHandler, useState } from "react";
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
import { CirclePlus, Loader2 } from "lucide-react";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { useQuery } from "react-query";
import { getAvailableWorkorderNumbers, getWorkorderContractors, getStepByWorkorderNumber } from "@/lib/api";

const WorkorderSchema = z.object({
  contractorId: z.string().min(1, "Contractor ID is required"),
  contractorName: z.string().min(1, "Contractor Name is required"),
  address: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.string().length(0)),
  gstin: z.string().optional(),
  gst: z.coerce.number().min(0, "GST cannot be negative").default(0),
  woNumber: z.string().min(1, "WO No. is required"),
  woDate: z.string().min(1, "WO Date is required"),
  salesOrderNumber: z.string().optional(),
  priceBasis: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  planId: z.string().optional(),
  deliverySchedule: z.string().optional(),
  paymentTerms: z.string().optional(),
  transportation: z.string().optional(),
  shippingName: z.string().optional(),
  shippingAddress: z.string().optional(),
  shippingContactNo: z.string().optional(),
  shippingEmail: z.string().email("Invalid shipping email address").optional().or(z.string().length(0)),
});

export type WorkorderFormValues = z.infer<typeof WorkorderSchema>;

export default function WorkorderAddForm({
  onSubmit,
  onCancel,
  defaultValues = {},
  isSubmitting = false,
  isEditMode = false,
}: {
  onSubmit: SubmitHandler<WorkorderFormValues>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<WorkorderFormValues>;
  isSubmitting?: boolean;
  isEditMode?: boolean;
}) {
  const form = useForm<WorkorderFormValues>({
    resolver: zodResolver(WorkorderSchema),
    defaultValues: {
      gst: 18, // Default GST rate
      woDate: new Date().toISOString().split('T')[0], // Today's date as default
      ...defaultValues,
    },
  });

  // Fetch contractors using React Query
  const { 
    data: contractors = [], 
    isLoading: isLoadingContractors  } = useQuery("workorderContractors", getWorkorderContractors);

  // Fetch available work order numbers
  const { 
    data: availableWoNumbers = [], 
    isLoading: isLoadingWoNumbers  } = useQuery("availableWorkorderNumbers", getAvailableWorkorderNumbers);

  // State to track the selected WO details
  const [, setSelectedWoDetails] = useState<any>(null);
  const [isLoadingWoDetails, setIsLoadingWoDetails] = useState(false);

  const handleContractorChange = async (contractorId: string) => {
  // Log the selected contractor ID to help with debugging
  console.log("Selected contractor ID:", contractorId);
  
  const selected = contractors.find((c: any) => c.contractor_id.toString() === contractorId);
  if (selected) {
    // Ensure contractor ID is handled as a string to avoid NaN issues
    form.setValue("contractorId", selected.contractor_id.toString());
    form.setValue("contractorName", selected.contractor_name);
    form.setValue("address", selected.address || "");
    form.setValue("email", selected.email_id || "");
    form.setValue("gstin", selected.gstin || "");
    
    // If payment terms are available, set them
    if (selected.payment_terms) {
      form.setValue("paymentTerms", selected.payment_terms);
    }
  }
};

  const handleWOChange = async (woNumber: string) => {
    try {
      setIsLoadingWoDetails(true);
      const woDetails = await getStepByWorkorderNumber(woNumber);
      setSelectedWoDetails(woDetails);
      
      // Set form values
      form.setValue("woNumber", woNumber);
      
      // If wo_date is available in the step data, use it
      if (woDetails?.wo_date) {
        form.setValue("woDate", woDetails.wo_date);
      }

      // Set plan ID if available
      if (woDetails?.plan_id) {
        form.setValue("planId", woDetails.plan_id.toString());
      }

      // Set contractor name if available and no contractor is already selected
      if (woDetails?.contractor_name && !form.getValues("contractorName")) {
        // Find contractor ID by name
        const contractor = contractors.find((c: any) => 
          c.contractor_name === woDetails.contractor_name
        );
        
        if (contractor) {
          handleContractorChange(contractor.contractor_id.toString());
        } else {
          form.setValue("contractorName", woDetails.contractor_name);
        }
      }
    } catch (error) {
      console.error("Error fetching work order details:", error);
    } finally {
      setIsLoadingWoDetails(false);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contractor Selection */}
          <FormField
            control={form.control}
            name="contractorId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contractor</FormLabel>
                <FormControl>
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      field.onChange(val);
                      handleContractorChange(val);
                    }}
                    disabled={isLoadingContractors || isSubmitting}
                  >
                    <SelectTrigger>
                      {isLoadingContractors ? (
                        <div className="flex items-center">
                          <Loader2 size={16} className="mr-2 animate-spin" />
                          Loading...
                        </div>
                      ) : (
                        <SelectValue placeholder="Select Contractor" />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      {contractors.map((c: any) => (
                        <SelectItem key={c.contractor_id} value={c.contractor_id.toString()}>
                          {c.contractor_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contractorName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contractor Name</FormLabel>
                <FormControl>
                  <Input {...field} readOnly placeholder="Auto-filled after selecting Contractor" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Address and Email */}
          <FormField control={form.control} name="address" render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Textarea {...field} placeholder="Enter Address" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          <FormField control={form.control} name="email" render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl><Input type="email" {...field} placeholder="Enter Email" /></FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          {/* GSTIN and GST */}
          <FormField control={form.control} name="gstin" render={({ field }) => (
            <FormItem>
              <FormLabel>GSTIN</FormLabel>
              <FormControl><Input {...field} placeholder="Enter GSTIN" /></FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          <FormField control={form.control} name="gst" render={({ field }) => (
            <FormItem>
              <FormLabel>GST %</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  {...field} 
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  placeholder="Enter GST percentage" 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          {/* Work Order Number and Date */}
          <FormField control={form.control} name="woNumber" render={({ field }) => (
          <FormItem>
            <FormLabel>WO No.</FormLabel>
            <FormControl>
              {isEditMode ? (
                <Input {...field} readOnly placeholder="WO Number" />
              ) : (
                <Select
                  value={field.value}
                  onValueChange={(val) => {
                    field.onChange(val);
                    handleWOChange(val);
                  }}
                  disabled={isLoadingWoNumbers || isLoadingWoDetails || isSubmitting}
                >
                  <SelectTrigger>
                    {isLoadingWoNumbers || isLoadingWoDetails ? (
                      <div className="flex items-center">
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Loading...
                      </div>
                    ) : (
                      <SelectValue placeholder="Select WO No." />
                    )}
                  </SelectTrigger>
                  <SelectContent>
                    {availableWoNumbers.map((wo: any) => (
                      <SelectItem key={wo.wo_number} value={wo.wo_number}>
                        {wo.wo_number} - {wo.step_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </FormControl>
            <FormMessage />
          </FormItem>
        )}/>

          <FormField control={form.control} name="woDate" render={({ field }) => (
            <FormItem>
              <FormLabel>WO Date</FormLabel>
              <FormControl><Input type="date" {...field} placeholder="WO Date" /></FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          {/* Plan ID and Sales Order */}
          <FormField control={form.control} name="planId" render={({ field }) => (
            <FormItem>
              <FormLabel>Plan ID</FormLabel>
              <FormControl><Input {...field} readOnly placeholder="Auto-filled from WO selection" /></FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          <FormField control={form.control} name="salesOrderNumber" render={({ field }) => (
            <FormItem>
              <FormLabel>Sales Order No.</FormLabel>
              <FormControl><Input {...field} placeholder="Sales Order No." /></FormControl>
              <FormMessage />
            </FormItem>
          )}/>

          {/* Other Details */}
          <FormField control={form.control} name="priceBasis" render={({ field }) => (
            <FormItem><FormLabel>Price Basis</FormLabel><FormControl><Input {...field} placeholder="Enter Price Basis" /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="startDate" render={({ field }) => (
            <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input type="date" {...field} placeholder="Start Date" /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="endDate" render={({ field }) => (
            <FormItem><FormLabel>End Date</FormLabel><FormControl><Input type="date" {...field} placeholder="End Date" /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="deliverySchedule" render={({ field }) => (
            <FormItem><FormLabel>Delivery Schedule</FormLabel><FormControl><Input {...field} placeholder="Delivery Schedule" /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="paymentTerms" render={({ field }) => (
            <FormItem><FormLabel>Payment Terms</FormLabel><FormControl><Input {...field} placeholder="Payment Terms" /></FormControl><FormMessage /></FormItem>
          )}/>

          <FormField control={form.control} name="transportation" render={({ field }) => (
            <FormItem><FormLabel>Transportation</FormLabel><FormControl><Input {...field} placeholder="Transportation" /></FormControl><FormMessage /></FormItem>
          )}/>
        </div>

        {/* Shipping Details heading */}
        <h2 className="text-xl font-semibold mb-4 mt-8">Shipping Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="shippingName" render={({ field }) => (
            <FormItem><FormLabel>Shipping Name</FormLabel><FormControl><Input {...field} placeholder="Shipping Name" /></FormControl><FormMessage /></FormItem>
          )}/>
          <FormField control={form.control} name="shippingAddress" render={({ field }) => (
            <FormItem><FormLabel>Shipping Address</FormLabel><FormControl><Textarea {...field} placeholder="Shipping Address" /></FormControl><FormMessage /></FormItem>
          )}/>
          <FormField control={form.control} name="shippingContactNo" render={({ field }) => (
            <FormItem><FormLabel>Shipping Contact No.</FormLabel><FormControl><Input {...field} placeholder="Shipping Contact No." /></FormControl><FormMessage /></FormItem>
          )}/>
          <FormField control={form.control} name="shippingEmail" render={({ field }) => (
            <FormItem><FormLabel>Shipping Email</FormLabel><FormControl><Input type="email" {...field} placeholder="Shipping Email" /></FormControl><FormMessage /></FormItem>
          )}/>
        </div>

        {/* Submit & Cancel */}
        <div className="flex gap-4 pt-6">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
          )}
          <Button 
            type="submit" 
            className="bg-blue-600 text-white hover:bg-blue-700" 
            disabled={isSubmitting || isLoadingContractors || isLoadingWoNumbers || isLoadingWoDetails}
          >
            {isSubmitting ? (
              <>
                <Loader2 size={16} className="mr-2 animate-spin" />
                {isEditMode ? "Updating..." : "Submitting..."}
              </>
            ) : (
              <>
                <CirclePlus size={16} className="mr-2" />
                {isEditMode ? "Update Work Order" : "Create Work Order"}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}