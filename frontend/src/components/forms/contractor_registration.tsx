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
import { MouseEventHandler, useEffect } from "react";

const ContractorSchema = z.object({
    contractor_name: z.string().min(1, "Contractor name is required"),
    type_of_contractor: z.string().min(1, "Contractor type is required"),
    contact_person: z.string().optional(),
    contact_no: z.string().optional(),
    email_id: z.string().email("Invalid email address").or(z.literal("")).optional(),
    address: z.string().optional(),
    contract_number: z.string().optional(),
    contract_start_date: z.string().optional(),
    contract_end_date: z.string().optional(),
    work: z.string().optional(),
    payment_terms: z.string().optional(),
    rate: z.preprocess(
        (val) => (val === "" ? undefined : Number(val)),
        z.number().optional()
    ).optional(),
    bank_name: z.string().optional(),
    bank_account_number: z.string().optional(),
    ifsc_swift_code: z.string().optional(),
});

type ContractorFormData = z.infer<typeof ContractorSchema>;

interface ContractorFormProps {
    onSubmit: SubmitHandler<ContractorFormData>;
    onCancel?: MouseEventHandler<HTMLButtonElement>;
    isSubmitting?: boolean;
    defaultValues?: Partial<ContractorFormData>;
}

export default function ContractorForm({
    onSubmit,
    onCancel,
    isSubmitting = false,
    defaultValues,
}: ContractorFormProps) {
    const form = useForm<ContractorFormData>({
        resolver: zodResolver(ContractorSchema),
    });

    useEffect(() => {
        if (defaultValues && Object.keys(defaultValues).length > 0) {
            form.reset(defaultValues);
        }
    }, [defaultValues, form.reset]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                {/* Basic Information Section */}
                <div>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
                            <p className="text-sm text-gray-600">Contractor details and identification</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FormField name="contractor_name" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Contractor Name *
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Enter contractor name"
                                        {...field}
                                        className="border-gray-300 focus:border-orange-500 focus:ring-orange-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="type_of_contractor" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                    </svg>
                                    Contractor Type *
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="e.g., Construction, Electrical, Plumbing"
                                        {...field}
                                        className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="work" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Work Description
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Description of work"
                                        {...field}
                                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Contact Information Section */}
                <div>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Contact Information</h3>
                            <p className="text-sm text-gray-600">Communication and address details</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FormField name="contact_person" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    Contact Person
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Primary contact name"
                                        {...field}
                                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="contact_no" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    Contact Number
                                </FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">+91</span>
                                        <Input
                                            placeholder="9876543210"
                                            {...field}
                                            className="pl-12 font-mono border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                                        />
                                    </div>
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="email_id" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                    </svg>
                                    Email Address
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        type="email"
                                        placeholder="contractor@example.com"
                                        {...field}
                                        className="border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="address" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2 col-span-full">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    Address
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Complete business address"
                                        {...field}
                                        className="border-gray-300 focus:border-teal-500 focus:ring-teal-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Contract Details Section */}
                <div>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Contract Details</h3>
                            <p className="text-sm text-gray-600">Agreement terms and financial information</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FormField name="contract_number" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                    </svg>
                                    Contract Number
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="CON-2024-001"
                                        {...field}
                                        className="font-mono border-gray-300 focus:border-cyan-500 focus:ring-cyan-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="contract_start_date" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    Start Date
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        type="date"
                                        {...field}
                                        className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="contract_end_date" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    End Date
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        type="date"
                                        {...field}
                                        className="border-gray-300 focus:border-red-500 focus:ring-red-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="payment_terms" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                    Payment Terms
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="e.g., 30 days, Net 15"
                                        {...field}
                                        className="border-gray-300 focus:border-amber-500 focus:ring-amber-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="rate" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                    </svg>
                                    Rate (₹)
                                </FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">₹</span>
                                        <Input
                                            type="number"
                                            placeholder="5000"
                                            {...field}
                                            className="pl-8 border-gray-300 focus:border-green-500 focus:ring-green-500 transition-all duration-200 shadow-sm"
                                        />
                                    </div>
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Bank Details Section */}
                <div>
                    <div className="flex items-center space-x-3 mb-6">
                        <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                            </svg>
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900">Bank Details</h3>
                            <p className="text-sm text-gray-600">Banking information for payments</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FormField name="bank_name" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    Bank Name
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="e.g., State Bank of India"
                                        {...field}
                                        className="border-gray-300 focus:border-purple-500 focus:ring-purple-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="bank_account_number" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                                    </svg>
                                    Account Number
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="Account number"
                                        {...field}
                                        className="font-mono border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 transition-all duration-200 shadow-sm"
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />

                        <FormField name="ifsc_swift_code" control={form.control} render={({ field }) => (
                            <FormItem className="space-y-2">
                                <FormLabel className="text-sm font-semibold text-gray-700 flex items-center">
                                    <svg className="w-4 h-4 mr-2 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    IFSC Code
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="IFSC code"
                                        {...field}
                                        className="font-mono uppercase border-gray-300 focus:border-slate-500 focus:ring-slate-500 transition-all duration-200 shadow-sm"
                                        onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500 text-xs" />
                            </FormItem>
                        )} />
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                    <div className="text-sm text-gray-500 flex items-center">
                        <svg className="w-4 h-4 mr-1 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        Fields marked with * are required
                    </div>
                    <div className="flex gap-4">
                        <Button
                            type="button"
                            onClick={onCancel}
                            variant="outline"
                            className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 transition-all duration-200"
                        >
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-6 py-2 bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-500 text-white transition-all duration-200"
                        >
                            {isSubmitting ? (
                                <svg className="w-5 h-5 mr-2 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="10" strokeWidth="4" className="opacity-25" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M4 12a8 8 0 018-8v8H4z" className="opacity-75" />
                                </svg>
                            ) : (
                                <CirclePlus className="w-4 h-4 mr-2" />
                            )}
                            {isSubmitting ? "Submitting..." : "Submit"}
                        </Button>
                    </div>
                </div>
            </form>
        </Form>
    );
}



