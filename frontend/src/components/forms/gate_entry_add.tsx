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
import { CirclePlus } from "lucide-react";

const GateEntryRegistrySchema = z.object({
  entry_id: z.string().min(1, "Entry ID is required"),
  entry_type: z.string().min(1, "Entry Type is required"),
  entry_date: z.string().min(1, "Entry Date is required"),
  entry_time: z.string().min(1, "Entry Time is required").regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please enter a valid time (HH:MM)"),
  employee_name: z.string().min(1, "Employee Name is required"),
  id_type: z.string().min(1, "ID Type is required"),
  id_number: z.string().min(1, "ID Number is required"),
  contact_number: z.string().optional(),
  purpose_of_visit: z.string().optional(),
  department_to_visit: z.string().optional(),
  authorized_by: z.string().optional(),
  gate_pass_no: z.string().optional(),
  status: z.string().optional(),
  pass_issued: z.string().optional(),
  remarks: z.string().optional(),
});

export default function GateEntryRegistryForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(GateEntryRegistrySchema),
    defaultValues, // ✅ ensures edit mode is supported
  });

  // Set default values for time fields if they're empty
  useEffect(() => {
    if (!defaultValues.entry_time && !form.getValues("entry_time")) {
      // Set current time as default for entry time
      const now = new Date();
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM format
      form.setValue("entry_time", currentTime);
    }
    
    if (!defaultValues.entry_date && !form.getValues("entry_date")) {
      // Set current date as default for entry date
      const now = new Date();
      const currentDate = now.toISOString().slice(0, 10); // YYYY-MM-DD format
      form.setValue("entry_date", currentDate);
    }
  }, [defaultValues, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">
          <FormField
            control={form.control}
            name="entry_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry ID</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Entry ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="entry_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry Type</FormLabel>
                <FormControl>
                  <select {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="">Select Entry Type</option>
                    <option value="employee">Employee</option>
                    <option value="visitor">Visitor</option>
                    <option value="contractor">Contractor</option>
                    <option value="vendor">Vendor</option>
                    <option value="guest">Guest</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="entry_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="entry_time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry Time</FormLabel>
                <FormControl>
                  <Input 
                    type="time" 
                    {...field}
                    value={field.value || ""}
                    onChange={(e) => {
                      // Ensure the time is in HH:MM format
                      const timeValue = e.target.value;
                      field.onChange(timeValue);
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="employee_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Employee Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="id_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ID Type</FormLabel>
                <FormControl>
                  <select {...field} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <option value="">Select ID Type</option>
                    <option value="employee_id">Employee ID</option>
                    <option value="aadhar">Aadhar</option>
                    <option value="pan">PAN</option>
                    <option value="driving_license">Driving License</option>
                    <option value="passport">Passport</option>
                    <option value="other">Other</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="id_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ID Number</FormLabel>
                <FormControl>
                  <Input placeholder="Enter ID Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contact_number"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact Number</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Contact Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="purpose_of_visit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Purpose of Visit</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Purpose of Visit" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="department_to_visit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department to Visit</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Department" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="authorized_by"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Authorized By</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Authorized Person" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="gate_pass_no"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Gate Pass No (if any)</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Gate Pass Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />



          <FormField
            control={form.control}
            name="remarks"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Remarks</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Remarks" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-4 pt-8">
          <Button onClick={onCancel} variant="outline">
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
          >
            <CirclePlus size={16} className="mr-2" />
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
}
