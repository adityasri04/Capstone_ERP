import { MouseEventHandler } from "react";
import { SubmitHandler, useForm, useFieldArray } from "react-hook-form";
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
import { CirclePlus, Trash2 } from "lucide-react";
import React from "react";
import {
  HRMS_FORM_ACTIONS_CLASS,
  HRMS_FORM_GRID_CLASS,
  HRMS_FORM_SECTION_GAP_CLASS,
  HRMS_FORM_SECTION_HEADING_CLASS,
  HRMS_FORM_SECTION_SUBHEADING_CLASS,
} from "@/components/hrms/formStyles";
import { HRMS_FORM_ACTION_BUTTON_CLASS } from "@/components/hrms/formLayout";

// ------------------------ Schema ------------------------
const PerformanceSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  employeeName: z.string().min(1, "Employee is required"),
  performance: z.array(
    z.object({
      parameter: z.string().min(1),
      idealValue: z.string().min(1),
      valueEarned: z.string().optional(),
      comments: z.string().optional(),
    }),
  ),
});

export type PerformanceFormData = z.infer<typeof PerformanceSchema>;

// ------------------------ Props ------------------------
interface PerformanceFormProps {
  onSubmit: SubmitHandler<PerformanceFormData>;
  defaultValues?: Partial<PerformanceFormData>;
  employeeOptions?: string[];
  onCancel?: MouseEventHandler<HTMLButtonElement>;
}

// ------------------------ Component ------------------------
export default function PerformanceForm({
  onSubmit,
  defaultValues = {},
  employeeOptions = [],
  onCancel,
}: PerformanceFormProps) {
  const form = useForm<PerformanceFormData>({
    resolver: zodResolver(PerformanceSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      employeeName: "",
      performance: [{ parameter: "", idealValue: "", valueEarned: "", comments: "" }],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "performance",
  });

  const [query, setQuery] = React.useState("");
  const filteredEmployees =
    query === ""
      ? employeeOptions
      : employeeOptions.filter((emp) => emp.toLowerCase().includes(query.toLowerCase()));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS}>
        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Review Period</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Specify the performance cycle window</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <FormField
              control={form.control}
              name="startDate"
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
              control={form.control}
              name="endDate"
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
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Employee</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Search and attach the team member you are reviewing</p>
          </div>

          <FormField
            control={form.control}
            name="employeeName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee Name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      field.onChange(e);
                    }}
                    list="employee-options"
                    placeholder="Search or select employee..."
                  />
                </FormControl>
                <datalist id="employee-options">
                  {filteredEmployees.map((emp) => (
                    <option key={emp} value={emp} />
                  ))}
                </datalist>
                <FormMessage />
              </FormItem>
            )}
          />
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-1">
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Performance Parameters</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>
              Track objectives, ideal values, outcomes, and feedback for this cycle
            </p>
          </div>

          <div className="space-y-5">
            {fields.map((item, index) => (
              <div
                key={item.id}
                className="space-y-4 rounded-[16px] border border-[#e1e6f5] bg-white p-5 shadow-[0_18px_36px_-34px_rgba(55,63,106,0.45)]"
              >
                <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-4 items-end`}>
                  <FormField
                    control={form.control}
                    name={`performance.${index}.parameter`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Parameter</FormLabel>
                        <FormControl>
                          <Input placeholder="Parameter" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`performance.${index}.idealValue`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Ideal Value</FormLabel>
                        <FormControl>
                          <Input placeholder="Ideal Value" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`performance.${index}.valueEarned`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Value Earned</FormLabel>
                        <FormControl>
                          <Input placeholder="Value Earned" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => remove(index)}
                      className="h-11 w-11 rounded-[10px] border border-[#f5d6d6] bg-[#fff4f4] text-[#c53b3b] hover:border-[#f0bcbc] hover:bg-[#ffe6e6]"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name={`performance.${index}.comments`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Comments</FormLabel>
                      <FormControl>
                        <Input placeholder="Add comments" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}

            <Button
              type="button"
              onClick={() => append({ parameter: "", idealValue: "", valueEarned: "", comments: "" })}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#bfe5c7] bg-[#e9f8ef] px-4 py-2 text-sm font-semibold text-[#1f8f44] shadow-[0_12px_28px_-26px_rgba(34,101,52,0.7)] transition hover:bg-[#dcf5e4]"
            >
              <CirclePlus size={16} />
              Add Parameter
            </Button>
          </div>
        </section>

        <div className={HRMS_FORM_ACTIONS_CLASS}>
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]"
            >
              Cancel
            </Button>
          )}
          <Button type="submit" className={HRMS_FORM_ACTION_BUTTON_CLASS}>
            <CirclePlus size={16} className="mr-2" />
            Submit Review
          </Button>
        </div>
      </form>
    </Form>
  );
}
