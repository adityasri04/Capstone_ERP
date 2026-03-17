// FILE: frontend/src/components/forms/contractor_history.tsx

import { useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { MouseEventHandler } from "react";

// Schema for validating the form data
const HistorySchema = z.object({
  work: z.string().min(1, "Work description is required"),
  uom: z.string().optional(),
  rate_of_work: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number().optional()
  ),
  total_price: z.preprocess(
    (val) => (val === "" ? undefined : Number(val)),
    z.number().optional()
  ),
  contract_start_date: z.string().optional(),
  contract_end_date: z.string().optional(),
  status: z.enum(["In Process", "Pending", "Completed"]),
});

type HistoryFormData = z.infer<typeof HistorySchema>;

interface ContractorHistoryFormProps {
  onSubmit: SubmitHandler<HistoryFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  isSubmitting?: boolean;
}

export default function ContractorHistoryForm({
  onSubmit,
  onCancel,
  isSubmitting = false,
}: ContractorHistoryFormProps) {
  const form = useForm<HistoryFormData>({
    resolver: zodResolver(HistorySchema),
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <FormField
            name="work"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Work</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Phase 1 Wiring" {...field} />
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
                <FormLabel>Unit of Measurement (UOM)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Lump Sum, Per Hour" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="rate_of_work"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Rate of Work</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 50000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="total_price"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Total Price</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 50000" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="contract_start_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="contract_end_date"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            name="status"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className="w-full border rounded px-3 py-2 h-10"
                  >
                    <option value="">Select status</option>
                    <option value="In Process">In Process</option>
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex gap-4 pt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
            </Button>
            <Button 
                type="submit" 
                className="bg-blue-600 text-white hover:bg-blue-700"
                disabled={isSubmitting}
            >
                {isSubmitting ? "Submitting..." : "Submit"}
            </Button>
        </div>
      </form>
    </Form>
  );
}
