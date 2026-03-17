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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import {
  HRMS_FORM_ACTIONS_CLASS,
  HRMS_FORM_GRID_CLASS,
  HRMS_FORM_SECTION_GAP_CLASS,
  HRMS_FORM_SECTION_HEADING_CLASS,
  HRMS_FORM_SECTION_SUBHEADING_CLASS,
  HRMS_FORM_SELECT_CLASS,
} from "@/components/hrms/formStyles";
import { HRMS_FORM_ACTION_BUTTON_CLASS } from "@/components/hrms/formLayout";

/* -------------------- ZOD Schema -------------------- */
const LeaveApplicationSchema = z.object({
  employeeName: z.string().min(1, "Employee name is required"),
  leavesRequired: z.coerce.number().min(0, "Enter leaves required"),
  startDate: z.string().min(1, "Start date required"),
  startTime: z.string().min(1, "Start time required"),
  endDate: z.string().min(1, "End date required"),
  endTime: z.string().min(1, "End time required"),
  leavesTaken: z.coerce.number().min(0, "Enter leaves taken"),
  reason: z.string().min(1, "Reason is required"),
  approvedBy: z.string().min(1, "Approved by is required"),
  leaveType: z.enum([
    "preapproved_2days",
    "preapproved_1day",
    "same_day_8hrs",
    "same_day_4hrs",
    "same_day_2hrs",
    "next_day",
  ]),
});

type LeaveApplicationFormData = z.infer<typeof LeaveApplicationSchema>;

/* -------------------- Component -------------------- */
export default function LeaveAddForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<LeaveApplicationFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement>;
  defaultValues?: Partial<LeaveApplicationFormData>;
}) {
  const form = useForm<LeaveApplicationFormData>({
    resolver: zodResolver(LeaveApplicationSchema),
    defaultValues: {
      employeeName: "",
      leavesRequired: 0,
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      leavesTaken: 0,
      reason: "",
      approvedBy: "",
      leaveType: "preapproved_2days",
      ...defaultValues,
    },
  });

  const localOnSubmit: SubmitHandler<LeaveApplicationFormData> = (data) => {
    onSubmit(data);
  };

  const leaveTypeOptions = [
    { label: "Pre-approved (2 days)", value: "preapproved_2days" },
    { label: "Pre-approved (1 day)", value: "preapproved_1day" },
    { label: "Same day (8 hrs)", value: "same_day_8hrs" },
    { label: "Same day (4 hrs)", value: "same_day_4hrs" },
    { label: "Same day (2 hrs)", value: "same_day_2hrs" },
    { label: "Next day", value: "next_day" },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(localOnSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS}>
        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Employee Details</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Identify the team member requesting leave</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <FormField
              control={form.control}
              name="employeeName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Employee Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Employee Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="leaveType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leave Type</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                        <SelectValue placeholder="Select leave type" />
                      </SelectTrigger>
                      <SelectContent>
                        {leaveTypeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Leave Window</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Select the start and end times for the leave</p>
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
              name="startTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Start Time</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} />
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

            <FormField
              control={form.control}
              name="endTime"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>End Time</FormLabel>
                  <FormControl>
                    <Input type="time" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Usage Summary</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Track allotted, used, and remaining leave</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-3`}>
            <FormField
              control={form.control}
              name="leavesRequired"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leaves Required (Days)</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="leavesTaken"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leaves Taken This Month</FormLabel>
                  <FormControl>
                    <Input type="number" min={0} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="approvedBy"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Approved By</FormLabel>
                  <FormControl>
                    <Input placeholder="Manager Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Reason Details</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Describe the rationale for the leave request</p>
          </div>

          <FormField
            control={form.control}
            name="reason"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Reason</FormLabel>
                <FormControl>
                  <Input placeholder="Reason for leave" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            Submit Leave Request
          </Button>
        </div>
      </form>
    </Form>
  );
}
