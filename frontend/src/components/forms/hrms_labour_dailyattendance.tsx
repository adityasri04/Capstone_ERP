import { useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  date: z.string().min(1, "Select date").refine(
    (val) => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return true;
      return val.length > 0;
    },
    { message: "Please enter a valid date" },
  ),
  status: z.enum(["Present", "Absent", "On Leave"]),
  scheduledIn: z.string().optional(),
  scheduledOut: z.string().optional(),
  actualIn: z.string().optional(),
  actualOut: z.string().optional(),
  otHours: z.string().optional(),
  tourOtHours: z.string().optional(),
});

export type DailyAttendanceFormData = z.infer<typeof DailyAttendanceSchema>;

/* -------------------- Dummy Employee List -------------------- */
const EMPLOYEES = [
  { id: "E101", name: "John Doe" },
  { id: "E102", name: "Ravi Patil" },
  { id: "E103", name: "Priya Sharma" },
  { id: "E104", name: "Amit Singh" },
];

/* -------------------- Props -------------------- */
type DailyAttendanceFormProps = {
  onSubmit?: SubmitHandler<DailyAttendanceFormData>;
  defaultValues?: Partial<DailyAttendanceFormData>;
  onCancel?: () => void;
  employees?: Array<{ id: string; name: string }>;
};

export default function LabourDailyAttendanceForm({
  onSubmit,
  defaultValues,
  onCancel,
  employees = EMPLOYEES,
}: DailyAttendanceFormProps) {
  const normalizeTime = (timeValue: string | null | undefined): string => {
    if (!timeValue) return "";
    const trimmed = String(timeValue).trim();
    if (!trimmed) return "";
    if (trimmed.includes(":") && trimmed.split(":").length === 3) {
      return trimmed.substring(0, 5);
    }
    if (trimmed.includes(":") && trimmed.split(":").length === 2) {
      const [hours, minutes] = trimmed.split(":");
      const h = parseInt(hours, 10);
      const m = parseInt(minutes, 10);
      if (!isNaN(h) && !isNaN(m) && h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
      }
    }
    return trimmed;
  };

  const form = useForm<DailyAttendanceFormData>({
    resolver: zodResolver(DailyAttendanceSchema),
    mode: "onChange",
    defaultValues: defaultValues || {
      employee: "",
      date: "",
      status: "Present",
      scheduledIn: "",
      scheduledOut: "",
      actualIn: "",
      actualOut: "",
      otHours: "",
      tourOtHours: "",
    },
  });

  useEffect(() => {
    if (defaultValues) {
      const normalizedDefaults = {
        ...defaultValues,
        date: defaultValues.date
          ? defaultValues.date.includes("/")
            ? (() => {
                const [dd, mm, yyyy] = defaultValues.date.split("/");
                return `${yyyy}-${mm}-${dd}`;
              })()
            : defaultValues.date.includes("T")
            ? defaultValues.date.split("T")[0]
            : defaultValues.date
          : "",
        scheduledIn: normalizeTime(defaultValues.scheduledIn) || "",
        scheduledOut: normalizeTime(defaultValues.scheduledOut) || "",
        actualIn: normalizeTime(defaultValues.actualIn) || "",
        actualOut: normalizeTime(defaultValues.actualOut) || "",
      };
      form.reset(normalizedDefaults);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const timeFields = ["scheduledIn", "scheduledOut", "actualIn", "actualOut"];
      timeFields.forEach((fieldName) => {
        const currentValue = form.getValues(fieldName as any);
        if (currentValue) {
          const normalized = normalizeTime(currentValue);
          if (normalized && normalized !== currentValue) {
            form.setValue(fieldName as any, normalized, { shouldValidate: false });
          }
        }
      });
    }, 100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const normalizeDateForSubmit = (dateValue: string): string => {
    if (!dateValue) return dateValue;
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      return dateValue;
    }
    if (dateValue.includes("T")) {
      return dateValue.split("T")[0];
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
      const [dd, mm, yyyy] = dateValue.split("/");
      return `${yyyy}-${mm}-${dd}`;
    }
    try {
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
      }
    } catch (e) {}
    return dateValue;
  };

  const handleSubmit: SubmitHandler<DailyAttendanceFormData> = onSubmit
    ? (data) => {
        const normalizedData = {
          ...data,
          date: normalizeDateForSubmit(data.date),
        };
        onSubmit(normalizedData);
      }
    : (data) => console.log("Form Data:", data);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS} noValidate>
        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Attendance Details</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Select the labour, date, and attendance status</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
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

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-1`}>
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
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Scheduled Timing</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Rostered shift for the labour</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <FormField
              control={form.control}
              name="scheduledIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scheduled In</FormLabel>
                  <FormControl>
                    <Input
                      type="time"
                      step="60"
                      value={normalizeTime(field.value) || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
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
                    <Input
                      type="time"
                      step="60"
                      value={normalizeTime(field.value) || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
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
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Recorded check-in/check-out</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <FormField
              control={form.control}
              name="actualIn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Actual In</FormLabel>
                  <FormControl>
                    <Input
                      type="time"
                      step="60"
                      value={normalizeTime(field.value) || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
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
                    <Input
                      type="time"
                      step="60"
                      value={normalizeTime(field.value) || ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Overtime Tracking</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Capture regular OT and tour entries</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-2`}>
            <FormField
              control={form.control}
              name="otHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>OT Hours</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.25" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tourOtHours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tour OT Hours</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.25" min="0" {...field} />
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
            Submit Attendance
          </Button>
        </div>
      </form>
    </Form>
  );
}
