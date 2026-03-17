import { useForm } from "react-hook-form";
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
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useQuery } from "react-query";

const formSchema = z.object({
  company_name: z.string(),
  address: z.string(),
  FSSAI: z.string(),
  GSTIN: z.string(),
  primary_contact: z.string(),
  secondary_contact: z.string(),
  email: z.string().email(),
  state: z.string(),
  code: z.string(),

  company_bank_name: z.string(),
  pan: z.string(),
  bank_name: z.string(),
  account_number: z.string(),
  branch_and_code: z.string(),
});

export default function EditCompanyInformation() {
  const navigate = useNavigate();

  const { data: company_details } = useQuery(["company_details"], async () => {
    const res = await api.get("/admin/company-details");
    return res.data.payload;
  });

  const { data: bank_details } = useQuery(["bank_details"], async () => {
    const res = await api.get("/admin/bank-details");
    return res.data.payload;
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      company_name: company_details?.name,
      address: company_details?.address,
      FSSAI: company_details?.FSSAI,
      GSTIN: company_details?.GSTIN,
      primary_contact: company_details?.primary_contact,
      secondary_contact: company_details?.secondary_contact,
      email: company_details?.email,
      state: company_details?.state,
      code: company_details?.code,

      company_bank_name: bank_details?.name,
      pan: bank_details?.pan,
      bank_name: bank_details?.bank_name,
      account_number: bank_details?.account_number,
      branch_and_code: bank_details?.branch_and_code,
    },
    values: {
      company_name: company_details?.name,
      address: company_details?.address,
      FSSAI: company_details?.FSSAI,
      GSTIN: company_details?.GSTIN,
      primary_contact: company_details?.primary_contact,
      secondary_contact: company_details?.secondary_contact,
      email: company_details?.email,
      state: company_details?.state,
      code: company_details?.code,

      company_bank_name: bank_details?.name,
      pan: bank_details?.pan,
      bank_name: bank_details?.bank_name,
      account_number: bank_details?.account_number,
      branch_and_code: bank_details?.branch_and_code,
    },
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    try {
      await api.patch("/admin/company-details", {
        ...data,
        name: data.company_name,
      });

      await api.patch("/admin/bank-details", {
        ...data,
        name: data.company_bank_name,
      });
      navigate(-1);
    } catch {
      toast.error("Something went wrong, try again.");
    }
  }

  return (
    <div className="p-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="pt-6">
          <h1 className="text-2xl pb-4">Company Details</h1>

          <div className="gap-x-16 gap-y-8 grid grid-cols-3">
            <FormField
              control={form.control}
              name="company_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State Code</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter state code" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="primary_contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Primary Contact Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Primary Contact" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="secondary_contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Secondary Contact Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Secondary Contact" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email ID</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="FSSAI"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>FSSAI Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter FSSAI" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="GSTIN"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>GSTIN</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter GSTIN" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>State</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter state" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <h1 className="text-2xl py-4 pt-8">Bank Details</h1>

          <div className="gap-8 grid grid-cols-2 w-9/12">
            <FormField
              control={form.control}
              name="company_bank_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Company Bank Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Company Bank Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Pan Card</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Company PAN" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bank_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Bank Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="account_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Account Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="branch_and_code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Branch & IFS Code</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Branch & IFS Code" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button type="submit" className="bg-[#7181E7] mt-8">
            Submit
          </Button>

          <Button type="button" onClick={() => navigate(-1)} className="ml-8" variant={"outline"}>
            Cancel
          </Button>
        </form>
      </Form>
    </div>
  );
}
