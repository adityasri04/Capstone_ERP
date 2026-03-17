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

const MaterialGatePassSchema = z.object({
  passId: z.string().optional(),
  passType: z.string().optional(),
  entryDate: z.string().optional(),
  entryTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Please enter a valid time (HH:MM)").optional().or(z.literal("")),
  materialDescription: z.string().optional(),
  vehicleNo: z.string().optional(),
  vendorOrCustomerName: z.string().optional(),
  status: z.string().optional(),
});

export default function MaterialGatePassForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(MaterialGatePassSchema),
    defaultValues, // allows pre-filling for edit
  });

  // Set default values for date and time if not provided
  useEffect(() => {
    const currentDate = new Date();
    const currentTime = currentDate.toTimeString().slice(0, 5); // HH:MM format
    
    // Only set defaults if not in edit mode (no defaultValues provided)
    if (!defaultValues.entryDate && !defaultValues.entryTime) {
      form.setValue('entryDate', currentDate.toISOString().slice(0, 10)); // YYYY-MM-DD
      form.setValue('entryTime', currentTime); // HH:MM
    }
  }, [defaultValues, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">

          <FormField
            control={form.control}
            name="passId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pass ID</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Pass ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Dropdown for Pass Type */}
          <FormField
            control={form.control}
            name="passType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pass Type</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Pass Type</option>
                    <option value="inward">Inward</option>
                    <option value="outward">Outward</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Entry Date */}
          <FormField
            control={form.control}
            name="entryDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry Date</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    value={field.value || ""} 
                    onChange={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Entry Time */}
          <FormField
            control={form.control}
            name="entryTime"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Entry Time</FormLabel>
                <FormControl>
                  <Input 
                    type="time" 
                    value={field.value || ""} 
                    onChange={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="materialDescription"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Material Description</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Material Description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vehicleNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vehicle No.</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Vehicle Number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="vendorOrCustomerName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendor / Customer Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Vendor or Customer Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Dropdown for Status */}
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Status</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                    <option value="rejected">Rejected</option>
                  </select>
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
