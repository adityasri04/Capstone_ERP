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
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { CirclePlus } from "lucide-react";

const VisitorRecordsSchema = z.object({
  visitor_id: z.string().min(1, "Visitor ID is required"),
  visitor_name: z.string().min(1, "Visitor Name is required"),
  contact_no: z.string().optional(),
  purpose_of_visit: z.string().optional(),
  department_to_visit: z.string().optional(),
  authorized_by: z.string().optional(),
  gate_pass_no: z.string().optional(),
  entry_date: z.string().optional(),
  entry_time: z.string().optional(),
  exit_time: z.string().optional(),
  pass_issued: z.string().optional(),
  visitor_type: z.string().optional(),
});

export default function VisitorRecordsForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<any>;
}) {
  const form = useForm<any>({
    resolver: zodResolver(VisitorRecordsSchema),
    defaultValues, // allows edit mode
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="grid grid-cols-3 gap-x-12 gap-y-4 pr-24">

          <FormField
            control={form.control}
            name="visitor_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visitor ID</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Visitor ID" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="visitor_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visitor Name</FormLabel>
                <FormControl>
                  <Input placeholder="Enter Visitor Name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="contact_no"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact No.</FormLabel>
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
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="exit_time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Exit Time</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Dropdown for Pass Issued */}
          <FormField
            control={form.control}
            name="pass_issued"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Pass Issued</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Dropdown for Visitor Type */}
          <FormField
            control={form.control}
            name="visitor_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Visitor Type</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="">Select Visitor Type</option>
                    <option value="staff_visitor">Staff Visitor</option>
                    <option value="labour">Labour</option>
                    <option value="guest">Guest</option>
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
