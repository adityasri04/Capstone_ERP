import { MouseEventHandler, useEffect } from "react";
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
import { CirclePlus, Trash2, Plus } from "lucide-react";
import {
  HRMS_FORM_ACTIONS_CLASS,
  HRMS_FORM_GRID_CLASS,
  HRMS_FORM_SECTION_HEADING_CLASS,
  HRMS_FORM_SECTION_SUBHEADING_CLASS,
  HRMS_FORM_SECTION_GAP_CLASS,
  HRMS_FORM_SELECT_CLASS,
  HRMS_FORM_RADIO_CLASS,
} from "@/components/hrms/formStyles";
import { HRMS_FORM_ACTION_BUTTON_CLASS } from "@/components/hrms/formLayout";

/**
 * Employee Add Form
 *
 * - Section: Employee Information
 * - Section: Personal Information
 * - Section: Documents (dynamic: docType + file)
 * - Section: Performance Parameters (dynamic: param name + ideal value)
 * - Section: Employment History (dynamic group of fields)
 *
 * No backend calls — purely frontend. Uses react-hook-form + useFieldArray.
 */

/* -------------------- ZOD Schema -------------------- */
const EmployeeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  designation: z.string().optional(),
  department: z.string().optional(),
  dob: z.string().optional(),
  joinDate: z.string().optional(),
  workLocation: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  contactNo: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),

  bankName: z.string().optional(),
  bankIfsc: z.string().optional(),
  bankAccNo: z.string().optional(),
  pfUan: z.string().optional(),
  aadharNo: z.string().optional(),
  panNo: z.string().optional(),

  documents: z
    .array(
      z.object({
        docType: z.string().min(1, "Select document type"),
        // file will be handled in form as File | null (can't validate File type in zod easily)
      })
    )
    .optional(),

  performanceParameters: z
    .array(
      z.object({
        paramName: z.string().optional(),
        idealValue: z.string().optional(),
      })
    )
    .optional(),

  employmentHistory: z
    .array(
      z.object({
        companyName: z.string().optional(),
        jobTitle: z.string().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        lastCtc: z.string().optional(),
        responsibilities: z.string().optional(),
        reasonForLeaving: z.string().optional(),
      })
    )
    .optional(),
});

type EmployeeFormData = z.infer<typeof EmployeeSchema> & {
  // react-hook-form will also hold File objects for documents
  documents?: Array<{ docType: string; file?: File | null }>;
};

/* -------------------- Default Document Types -------------------- */
const DEFAULT_DOC_TYPES = [
  "Aadhar Card",
  "PAN Card",
  "Resume",
  "Experience Letter",
  "Offer Letter",
  "Bank Passbook",
  "Education Certificate",
];

/* -------------------- Component -------------------- */
export default function EmployeeAddForm({
  onSubmit,
  onCancel,
  defaultValues = {},
}: {
  onSubmit: SubmitHandler<EmployeeFormData>;
  onCancel?: MouseEventHandler<HTMLButtonElement> | undefined;
  defaultValues?: Partial<EmployeeFormData>;
}) {
  const form = useForm<EmployeeFormData>({
    resolver: zodResolver(EmployeeSchema),
    defaultValues: {
      name: "",
      designation: "",
      department: "",
      dob: "",
      joinDate: "",
      workLocation: "",
      gender: undefined,
      contactNo: "",
      email: "",
      address: "",

      bankName: "",
      bankIfsc: "",
      bankAccNo: "",
      pfUan: "",
      aadharNo: "",
      panNo: "",

      documents: [{ docType: "", file: null }],
      performanceParameters: [{ paramName: "", idealValue: "" }],
      employmentHistory: [
        {
          companyName: "",
          jobTitle: "",
          startDate: "",
          endDate: "",
          lastCtc: "",
          responsibilities: "",
          reasonForLeaving: "",
        },
      ],

      ...defaultValues,
    },
  });

  /* Documents array (handles file inputs separately) */
  const {
    fields: docFields,
    append: appendDoc,
    remove: removeDoc,
    replace: replaceDocs,
  } = useFieldArray({
    control: form.control,
    name: "documents",
  });

  const {
    fields: paramFields,
    append: appendParam,
    remove: removeParam,
  } = useFieldArray({
    control: form.control,
    name: "performanceParameters",
  });

  const {
    fields: historyFields,
    append: appendHistory,
    remove: removeHistory,
  } = useFieldArray({
    control: form.control,
    name: "employmentHistory",
  });

  // Reset form when defaultValues change (for edit mode)
  useEffect(() => {
    console.log("Form received defaultValues:", defaultValues);
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      // Build the reset data - include all fields including arrays
      const resetData: any = {
        name: defaultValues.name || "",
        designation: defaultValues.designation || "",
        department: defaultValues.department || "",
        dob: defaultValues.dob || "",
        joinDate: defaultValues.joinDate || "",
        workLocation: defaultValues.workLocation || "",
        gender: defaultValues.gender || undefined,
        contactNo: defaultValues.contactNo || "",
        email: defaultValues.email || "",
        address: defaultValues.address || "",
        bankName: defaultValues.bankName || "",
        bankIfsc: defaultValues.bankIfsc || "",
        bankAccNo: defaultValues.bankAccNo || "",
        pfUan: defaultValues.pfUan || "",
        aadharNo: defaultValues.aadharNo || "",
        panNo: defaultValues.panNo || "",
        documents: defaultValues.documents || [{ docType: "", file: null }],
      };
      
      // Add employment history to resetData
      resetData.employmentHistory = defaultValues.employmentHistory && defaultValues.employmentHistory.length > 0 
        ? defaultValues.employmentHistory 
        : [{
            companyName: "",
            jobTitle: "",
            startDate: "",
            endDate: "",
            lastCtc: "",
            responsibilities: "",
            reasonForLeaving: "",
          }];

      // Add performance parameters to resetData
      resetData.performanceParameters = defaultValues.performanceParameters && defaultValues.performanceParameters.length > 0
        ? defaultValues.performanceParameters
        : [{ paramName: "", idealValue: "" }];
      
      console.log("Complete reset data:", resetData);
      console.log("Performance parameters:", resetData.performanceParameters);
      
      // Reset the form with all the data including arrays - this should populate everything
      form.reset(resetData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  // Keep files in form state by handling onChange for the file input
  // Only initialize if defaultValues is empty (add mode, not edit mode)
  useEffect(() => {
    // If there are no docs present and no defaultValues (add mode), initialize one empty row
    if ((!form.getValues("documents") || form.getValues("documents")!.length === 0) && (!defaultValues || Object.keys(defaultValues).length === 0)) {
      replaceDocs([{ docType: "", file: null }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFileChange = (index: number, file?: File | null) => {
    const docs = (form.getValues("documents")?.slice() || []) as Array<{ docType: string; file?: File | null }>;
    // Ensure the object has a docType so the shape matches the form's document type
    docs[index] = { ...(docs[index] || { docType: "" }), file };
    form.setValue("documents", docs);
  };

  const localOnSubmit: SubmitHandler<EmployeeFormData> = (data) => {
    // Remove any empty placeholder documents if docType empty and no file
    const cleanedDocs =
      data.documents?.filter((d) => (d?.docType || "").trim() || (d as any).file) || [];
    const payload = { ...data, documents: cleanedDocs };
    onSubmit(payload);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(localOnSubmit)} className={HRMS_FORM_SECTION_GAP_CLASS}>
        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Employee Information</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Primary employee identification details</p>
          </div>

          <div className={HRMS_FORM_GRID_CLASS}>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Full name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="designation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Designation</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className={HRMS_FORM_SELECT_CLASS}
                  >
                    <option value="">Select Designation</option>
                    <option value="Manager">Manager</option>
                    <option value="Labour">Labour</option>
                    <option value="Stores Manager">Stores Manager</option>
                    <option value="Asst. Manager">Asst. Manager</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />


          <FormField
            control={form.control}
            name="department"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <FormControl>
                  <Input placeholder="Department" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="dob"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="joinDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Join Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="workLocation"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Work Location</FormLabel>
                <FormControl>
                  <Input placeholder="Work Location" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Gender / Contact / Email / Address */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormItem>
            <FormLabel>Gender</FormLabel>
            <div className="flex items-center gap-4 mt-2">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="gender"
                  value="male"
                  checked={form.watch("gender") === "male"}
                  onChange={() => form.setValue("gender", "male")}
                  className={HRMS_FORM_RADIO_CLASS}
                />
                Male
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="gender"
                  value="female"
                  checked={form.watch("gender") === "female"}
                  onChange={() => form.setValue("gender", "female")}
                  className={HRMS_FORM_RADIO_CLASS}
                />
                Female
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="gender"
                  value="other"
                  checked={form.watch("gender") === "other"}
                  onChange={() => form.setValue("gender", "other")}
                  className={HRMS_FORM_RADIO_CLASS}
                />
                Other
              </label>
            </div>
          </FormItem>

          <FormField
            control={form.control}
            name="contactNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contact No.</FormLabel>
                <FormControl>
                  <Input placeholder="Phone number" {...field} />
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
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="Email address" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input placeholder="Postal address" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Personal Information</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Banking and statutory identifiers</p>
          </div>
          <div className={HRMS_FORM_GRID_CLASS}>
          <FormField
            control={form.control}
            name="bankName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank Name</FormLabel>
                <FormControl>
                  <Input placeholder="Bank name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bankIfsc"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank IFSC</FormLabel>
                <FormControl>
                  <Input placeholder="IFSC code" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="bankAccNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bank Account No.</FormLabel>
                <FormControl>
                  <Input placeholder="Account number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="pfUan"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PF UAN</FormLabel>
                <FormControl>
                  <Input placeholder="PF UAN" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="aadharNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Aadhar No.</FormLabel>
                <FormControl>
                  <Input placeholder="Aadhar number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="panNo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PAN No.</FormLabel>
                <FormControl>
                  <Input placeholder="PAN number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Documents</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Upload supporting employee records</p>
          </div>
          <div className="space-y-3">
          {docFields.map((item, idx) => {
            const selectedFile = form.watch(`documents.${idx}.file` as any);
            return (
            <div key={item.id} className="flex flex-col gap-3 rounded-[16px] border border-[#e4e8f5] bg-[#f8f9ff] px-4 py-4 md:flex-row md:items-center">
              <FormField
                control={form.control}
                name={`documents.${idx}.docType`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel className="sr-only">Document Type</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className={HRMS_FORM_SELECT_CLASS}
                      >
                        <option value="">Select document type</option>
                        {DEFAULT_DOC_TYPES.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex-1">
                <FormLabel className="sr-only">Upload</FormLabel>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    onChange={(e) => handleFileChange(idx, e.target.files?.[0] || null)}
                    accept="application/pdf,image/*"
                    className="text-sm"
                  />
                  {selectedFile?.name && (
                    <span className="text-sm text-gray-600 truncate">
                      {selectedFile.name}
                    </span>
                  )}
                  {!selectedFile?.name && (
                    <span className="text-sm text-gray-400">no file selected</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => appendDoc({ docType: "", file: null })}
                  title="Add document"
                >
                  <Plus size={14} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => removeDoc(idx)}
                  title="Remove document"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
            );
          })}
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Performance Parameters</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Establish evaluation metrics</p>
          </div>
          <div className="space-y-3">
          {paramFields.map((p, i) => (
            <div key={p.id} className="flex flex-col gap-3 rounded-[16px] border border-[#e4e8f5] bg-[#f8f9ff] px-4 py-4 md:flex-row">
              <FormField
                control={form.control}
                name={`performanceParameters.${i}.paramName`}
                render={({ field }) => (
                  <FormItem className="flex-1">
                    <FormLabel className="sr-only">Parameter Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Parameter Name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name={`performanceParameters.${i}.idealValue`}
                render={({ field }) => (
                  <FormItem className="w-48">
                    <FormLabel className="sr-only">Ideal Value</FormLabel>
                    <FormControl>
                      <Input placeholder="Ideal Value" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={() => appendParam({ paramName: "", idealValue: "" })}>
                  <Plus size={14} />
                </Button>
                <Button type="button" variant="ghost" onClick={() => removeParam(i)}>
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className={HRMS_FORM_SECTION_HEADING_CLASS}>Employment History</h2>
            <p className={HRMS_FORM_SECTION_SUBHEADING_CLASS}>Previous roles and responsibilities</p>
          </div>
          <div className="space-y-4">
          {historyFields.map((h, idx) => (
            <div key={h.id} className="rounded-[18px] border border-[#e4e8f5] bg-[#f8f9ff] px-5 py-5 shadow-[0_16px_36px_-30px_rgba(63,76,125,0.22)] space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name={`employmentHistory.${idx}.companyName`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Company" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`employmentHistory.${idx}.jobTitle`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Title</FormLabel>
                      <FormControl>
                        <Input placeholder="Job title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`employmentHistory.${idx}.lastCtc`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last CTC</FormLabel>
                      <FormControl>
                        <Input placeholder="Last drawn CTC" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <FormField
                  control={form.control}
                  name={`employmentHistory.${idx}.startDate`}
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
                  name={`employmentHistory.${idx}.endDate`}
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
                  name={`employmentHistory.${idx}.responsibilities`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Responsibilities</FormLabel>
                      <FormControl>
                        <Input placeholder="Responsibilities" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <FormField
                  control={form.control}
                  name={`employmentHistory.${idx}.reasonForLeaving`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Reason for Leaving</FormLabel>
                      <FormControl>
                        <Input placeholder="Reason for leaving" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => appendHistory({
                    companyName: "",
                    jobTitle: "",
                    startDate: "",
                    endDate: "",
                    lastCtc: "",
                    responsibilities: "",
                    reasonForLeaving: "",
                  })}>
                    <Plus size={14} />
                  </Button>
                  <Button type="button" variant="ghost" onClick={() => removeHistory(idx)}>
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          </div>
        </section>

        <div className={HRMS_FORM_ACTIONS_CLASS}>
          <Button
            onClick={onCancel}
            variant="outline"
            className="inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-5 py-2.5 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]"
          >
            Cancel
          </Button>
          <Button type="submit" className={HRMS_FORM_ACTION_BUTTON_CLASS}>
            <CirclePlus size={16} className="mr-2" />
            Submit Employee
          </Button>
        </div>
      </form>
    </Form>
  );
}
