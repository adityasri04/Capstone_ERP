"use client";

import { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { z } from "zod";

const contactSchema = z.object({
  contact_name: z.string().min(1, "Contact name is required"),
  designation: z.string().optional(),
  email: z.string().email("Invalid email").optional(),
  contact_no: z.string().min(10, "Mobile number required").max(10),
});

const formSchema = z.object({
  is_dealer: z.boolean(),
  customer_name: z.string().min(1, "Name is required"),
  customer_code: z.string().optional(),
  gst_no: z.string().optional(),
  pan_no: z.string().optional(),
  address: z.string().min(1, "Address is required"),
  whatsapp_number: z.string().optional(),
  contacts: z.array(contactSchema),
});

type CustomerFormValues = z.infer<typeof formSchema>;

interface AddCustomerFormProps {
  onSubmit: (data: CustomerFormValues) => void;
  defaultValues?: Partial<CustomerFormValues>;
  isSubmitting?: boolean;
  onCancel?: () => void;
}

export default function AddCustomerForm({
  onSubmit,
  defaultValues,
  isSubmitting,
  onCancel,
}: AddCustomerFormProps) {
  const [isDealer, setIsDealer] = useState(defaultValues?.is_dealer || false);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      is_dealer: defaultValues?.is_dealer ?? false,
      customer_name: defaultValues?.customer_name ?? "",
      customer_code: defaultValues?.customer_code ?? "",
      gst_no: defaultValues?.gst_no ?? "",
      pan_no: defaultValues?.pan_no ?? "",
      address: defaultValues?.address ?? "",
      whatsapp_number: defaultValues?.whatsapp_number ?? "",
      contacts: defaultValues?.contacts && defaultValues.contacts.length > 0
        ? defaultValues.contacts
        : [{ contact_name: "", designation: "", email: "", contact_no: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "contacts",
  });

  const handleSubmit = (values: CustomerFormValues) => {
    onSubmit(values);
  };

  return (
    <ScrollArea className="p-6">
      <Card className="p-6 shadow-lg border border-gray-200">
        <h2 className="text-2xl font-semibold mb-6">
          Add {isDealer ? "Dealer" : "Customer"}
        </h2>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="grid grid-cols-2 gap-6">
            
            {/* Dealer Switch */}
            <div className="flex gap-4 items-center col-span-2">
              <Switch
                checked={isDealer}
                onCheckedChange={(val: boolean | ((prevState: boolean) => boolean)) => {
                  const next = typeof val === "boolean" ? val : val(isDealer);
                  setIsDealer(next);
                  form.setValue("is_dealer", next);
                }}
              />
              <span className="font-medium">Dealer?</span>
            </div>

            {/* Basic Info */}
            <FormField
              control={form.control}
              name="customer_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{isDealer ? "Dealer Name" : "Customer Name"}</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customer_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Customer Code</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter code" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* GST + PAN */}
            <FormField
              control={form.control}
              name="gst_no"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GST Number</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter GST no" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pan_no"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PAN Number</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter PAN no" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter full address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* WhatsApp Number */}
            <FormField
              control={form.control}
              name="whatsapp_number"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel>WhatsApp Number</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Enter WhatsApp number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* DYNAMIC CONTACT LIST */}
            <div className="col-span-2 space-y-4 mt-4">
              <h3 className="text-lg font-semibold">Contact Details</h3>

              {fields.map((contact, index) => (
                <div key={contact.id} className="grid grid-cols-4 gap-4 border p-4 rounded-lg bg-gray-50 relative">

                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="absolute top-2 right-2 text-sm text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  )}

                  <FormField
                    control={form.control}
                    name={`contacts.${index}.contact_name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter contact name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`contacts.${index}.designation`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Designation</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter designation" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`contacts.${index}.email`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`contacts.${index}.contact_no`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile No.</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter mobile no" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              ))}

              {/* ➕ Add Contact Button */}
              <Button
                type="button"
                className="w-max"
                onClick={() =>
                  append({
                    contact_name: "",
                    designation: "",
                    email: "",
                    contact_no: "",
                  })
                }
              >
                + Add Contact
              </Button>
            </div>

            {/* Submit */}
            <div className="col-span-2 flex justify-end pt-4">
              <div className="flex gap-2">
                {onCancel && (
                  <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                  </Button>
                )}
                <Button className="bg-blue-600 text-white px-6" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </Card>
    </ScrollArea>
  );
}