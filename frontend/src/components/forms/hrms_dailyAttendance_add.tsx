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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CirclePlus } from "lucide-react";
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
const DailyAttendanceSchema = z.object({
  employee: z.string().min(1, "Select employee"),
  date: z.string().min(1, "Select date"),
  status: z.enum(["Present", "Absent", "On Leave"]),
  shiftType: z.enum(["General", "OT", "WFH"]),
  scheduledIn: z.string().optional(),
  scheduledOut: z.string().optional(),
  actualIn: z.string().optional(),
  actualOut: z.string().optional(),
});

export type DailyAttendanceFormData = z.infer<typeof DailyAttendanceSchema>;

/* -------------------- Props -------------------- */
type DailyAttendanceFormProps = {
  onSubmit?: SubmitHandler<DailyAttendanceFormData>;
  defaultValues?: Partial<DailyAttendanceFormData>;
  onCancel?: () => void;
  employees?: Array<{ id: string; name: string }>;
};

export default function DailyAttendanceForm({
  onSubmit,
  defaultValues,
  onCancel,
  employees = [],
}: DailyAttendanceFormProps) {
  const form = useForm<DailyAttendanceFormData>({
    resolver: zodResolver(DailyAttendanceSchema),
    defaultValues: defaultValues || {
      employee: "",
      date: "",
      status: "Present",
      shiftType: "General",
      scheduledIn: "",
      scheduledOut: "",
      actualIn: "",
      actualOut: "",
    },
  });

  const handleSubmit: SubmitHandler<DailyAttendanceFormData> = onSubmit
    ? onSubmit
    : (data) => console.log("Form Data:", data);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS}>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Attendance Details</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Select the employee and attendance window</p>
          </div>

        <div className={HRMS_FORM_GRID_CLASS.replace("lg:grid-cols-3", "lg:grid-cols-2")}
        >
          <FormField
            control={form.control}
            name="employee"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Employee</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                      <SelectValue placeholder="Select employee" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.name}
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
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className={HRMS_FORM_GRID_CLASS.replace("lg:grid-cols-3", "lg:grid-cols-2")}>
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Present">Present</SelectItem>
                      <SelectItem value="Absent">Absent</SelectItem>
                      <SelectItem value="On Leave">On Leave</SelectItem>
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="shiftType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Shift Type</FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className={HRMS_FORM_SELECT_CLASS}>
                      <SelectValue placeholder="Select shift type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="OT">OT</SelectItem>
                      <SelectItem value="WFH">WFH</SelectItem>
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
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Scheduled Timing</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Rostered shift timings</p>
          </div>
        <div className={HRMS_FORM_GRID_CLASS.replace("lg:grid-cols-3", "lg:grid-cols-2")}>
          <FormField
            control={form.control}
            name="scheduledIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Scheduled In</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="scheduledOut"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Scheduled Out</FormLabel>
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
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Actual Timing</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Recorded check-in and check-out</p>
          </div>
        <div className={HRMS_FORM_GRID_CLASS.replace("lg:grid-cols-3", "lg:grid-cols-2")}>
          <FormField
            control={form.control}
            name="actualIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Actual In</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="actualOut"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Actual Out</FormLabel>
                <FormControl>
                  <Input type="time" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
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
            Submit Attendance
          </Button>
        </div>
      </form>
    </Form>
  );
}
