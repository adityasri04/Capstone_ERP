import { MouseEventHandler, useState } from "react";
import { SubmitHandler, useFieldArray, useForm } from "react-hook-form";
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
import { CirclePlus, Trash } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const ServiceSchema = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  category: z.string().optional(),
  rate: z.union([z.string(), z.number()]).optional(),
  billing_unit: z.string().optional(),
  quantity_basis: z.string().optional(),
  short_description: z.string().optional(),
  parameters: z.array(
    z.object({
      param_name: z.string().optional(),
      ideal_value: z.string().optional(),
    }),
  ).optional(),
  scope_of_work: z.string().optional(),
  notes: z.string().optional(),
  default_terms: z.string().optional(),
  status: z.boolean().optional(),
});

export type ServiceFormValues = z.infer<typeof ServiceSchema>;

export default function ServiceForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<ServiceFormValues>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<ServiceFormValues>;
}) {
  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(ServiceSchema),
    defaultValues: {
      parameters: [{ param_name: "", ideal_value: "" }],
      status: true,
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "parameters",
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Service Code</FormLabel>
                <FormControl>
                  <Input placeholder="Enter service code" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Service Name *</FormLabel>
                <FormControl>
                  <Input placeholder="Enter service name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Category</FormLabel>
                <FormControl>
                  <Input placeholder="Category" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rate"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Rate (₹)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" placeholder="0.00" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="billing_unit"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Billing Unit</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Hour, Day, Each" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="quantity_basis"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Quantity Basis</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Per Hour, Per Unit" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="short_description"
            render={({ field }) => (
              <FormItem className="col-span-1 md:col-span-2 lg:col-span-3 space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Short Description</FormLabel>
                <FormControl>
                  <Textarea placeholder="Brief description" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Parameters dynamic list */}
        <div className="border rounded p-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-semibold text-gray-800">Service Parameters</div>
            <div>
              <Button type="button" onClick={() => append({ param_name: "", ideal_value: "" })} className="gap-2">
                <CirclePlus size={16} /> Add Parameter
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {fields.map((f, idx) => (
              <div key={f.id} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <FormField
                  control={form.control}
                  name={`parameters.${idx}.param_name` as const}
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">Parameter Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Voltage" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`parameters.${idx}.ideal_value` as const}
                  render={({ field }) => (
                    <FormItem className="space-y-2">
                      <FormLabel className="text-sm font-medium text-gray-700">Ideal Value</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 220V" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="destructive" onClick={() => remove(idx)} className="flex items-center gap-2">
                    <Trash size={14} /> Remove
                  </Button>
                </div>
              </div>
            ))}
            {fields.length === 0 && <div className="text-sm text-gray-500">No parameters added</div>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="scope_of_work"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Scope of Work</FormLabel>
                <FormControl>
                  <Textarea placeholder="Describe scope" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="text-sm font-semibold text-gray-700">Notes / Special Instructions</FormLabel>
                <FormControl>
                  <Textarea placeholder="Any special notes" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="default_terms"
          render={({ field }) => (
            <FormItem className="space-y-2">
              <FormLabel className="text-sm font-semibold text-gray-700">Default Terms & Conditions</FormLabel>
              <FormControl>
                <Textarea placeholder="Default T&C for this service" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex items-center justify-between pt-6 border-t border-gray-200">
          <div className="flex items-center gap-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3">
                  <FormControl>
                    <Switch checked={!!field.value} onCheckedChange={(v) => field.onChange(v)} />
                  </FormControl>
                  <FormLabel className="text-sm font-medium">Active</FormLabel>
                </FormItem>
              )}
            />
          </div>

          <div className="flex gap-4">
            <Button type="button" onClick={onCancel} variant="outline">Cancel</Button>
            <Button type="submit" className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">Create Service</Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
