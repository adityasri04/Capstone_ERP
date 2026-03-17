import { useEffect } from "react";
import { useForm, SubmitHandler, useWatch } from "react-hook-form";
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
const MonthlyAttendanceSchema = z.object({
  employee: z.string().min(1, "Select employee"),
  totalDays: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  presentDays: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  presentPercentage: z.number().optional(),
  score: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  lateMarks: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  lateMarksScore: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  leaves: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  leavesScore: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  absenteeism: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  audit1: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  safetyAudit: z.union([z.number(), z.string()]).transform((val) => Number(val) || 0),
  totalScore: z.number().optional(),
});

export type MonthlyAttendanceFormData = z.infer<typeof MonthlyAttendanceSchema>;

/* -------------------- Props -------------------- */
type MonthlyAttendanceFormProps = {
  onSubmit?: SubmitHandler<MonthlyAttendanceFormData>;
  defaultValues?: Partial<MonthlyAttendanceFormData>;
  onCancel?: () => void;
  employees?: Array<{ id: string; name: string }>;
};

export default function MonthlyAttendanceForm({
  onSubmit,
  defaultValues,
  onCancel,
  employees = [],
}: MonthlyAttendanceFormProps) {
  const form = useForm<MonthlyAttendanceFormData>({
    resolver: zodResolver(MonthlyAttendanceSchema),
    defaultValues: defaultValues || {
      employee: "",
      totalDays: 30,
      presentDays: 0,
      score: 0,
      lateMarks: 0,
      lateMarksScore: 0,
      leaves: 0,
      leavesScore: 0,
      absenteeism: 0,
      audit1: 0,
      safetyAudit: 5,
      presentPercentage: 0,
      totalScore: 0,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      const resetData = { ...defaultValues };
      if (resetData.totalDays && resetData.presentDays) {
        const percentage = resetData.totalDays > 0 ? (resetData.presentDays / resetData.totalDays) * 100 : 0;
        resetData.presentPercentage = parseFloat(percentage.toFixed(2));
      }
      form.reset(resetData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  const watchedTotalDays = useWatch({ control: form.control, name: "totalDays" });
  const watchedPresentDays = useWatch({ control: form.control, name: "presentDays" });
  const watchedScore = useWatch({ control: form.control, name: "score" });
  const watchedLateMarksScore = useWatch({ control: form.control, name: "lateMarksScore" });
  const watchedLeavesScore = useWatch({ control: form.control, name: "leavesScore" });
  const watchedAudit1 = useWatch({ control: form.control, name: "audit1" });
  const watchedSafetyAudit = useWatch({ control: form.control, name: "safetyAudit" });

  useEffect(() => {
    const percentage = watchedTotalDays > 0 ? (watchedPresentDays / watchedTotalDays) * 100 : 0;
    form.setValue("presentPercentage", parseFloat(percentage.toFixed(2)));

    const getNumericValue = (val: any) => {
      const num = Number(val);
      return isNaN(num) ? 0 : num;
    };

    const total =
      getNumericValue(watchedScore) +
      getNumericValue(watchedLateMarksScore) +
      getNumericValue(watchedLeavesScore) +
      getNumericValue(form.getValues("absenteeism")) +
      getNumericValue(watchedAudit1) +
      getNumericValue(watchedSafetyAudit);

    form.setValue("totalScore", total);
  }, [
    watchedTotalDays,
    watchedPresentDays,
    watchedScore,
    watchedLateMarksScore,
    watchedLeavesScore,
    watchedAudit1,
    watchedSafetyAudit,
    form,
  ]);

  const handleSubmit: SubmitHandler<MonthlyAttendanceFormData> = async (data) => {
    const totalDays = Number(form.getValues("totalDays")) || 0;
    const presentDays = Number(form.getValues("presentDays")) || 0;
    const percentage = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    const submitData = {
      ...data,
      presentPercentage: parseFloat(percentage.toFixed(2)),
      totalScore: Number(form.getValues("totalScore")) || 0,
    };

    if (onSubmit) {
      await onSubmit(submitData);
    } else {
      console.log("Monthly Attendance Data:", submitData);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS}>
        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Monthly Summary</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Capture totals and present percentage</p>
          </div>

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

          <div className={HRMS_FORM_GRID_CLASS}>
            <FormField
              control={form.control}
              name="totalDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Days</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="presentDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Present Days</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="presentPercentage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Present %</FormLabel>
                  <FormControl>
                    <Input {...field} readOnly />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Performance Metrics</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Scores, leaves and penalties</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-4`}>
            <FormField
              control={form.control}
              name="score"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Score (out of 10)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lateMarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Late Marks</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lateMarksScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Late Marks Score</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="leaves"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leaves</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-3`}>
            <FormField
              control={form.control}
              name="leavesScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Leaves Score</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="absenteeism"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Absenteeism</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div />
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Audits & Totals</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Record audit scores and total score</p>
          </div>

          <div className={`${HRMS_FORM_GRID_CLASS} lg:grid-cols-3`}>
            <FormField
              control={form.control}
              name="audit1"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>1st Audit</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="safetyAudit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Safety Audit</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="totalScore"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Score</FormLabel>
                  <FormControl>
                    <Input {...field} readOnly />
                  </FormControl>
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
            Submit Monthly Attendance
          </Button>
        </div>
      </form>
    </Form>
  );
}
