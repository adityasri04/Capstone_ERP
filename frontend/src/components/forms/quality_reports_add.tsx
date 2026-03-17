import { SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Key } from "react";

const Schema = z.object({
  parameters: z
    .array(
      z.object({
        name: z.string().optional(),
        value: z.string().optional(),
        flag: z.boolean().optional(),
      })
    )
    .optional(),
});

// Dummy Quality Master Parameters
const dummyQualityMasterParams = [
  { name: "Hardness", value: "55 HRC", flag: false },
  { name: "Surface Finish", value: "Ra 0.8", flag: true },
  { name: "Tolerance", value: "±0.02 mm", flag: false },
];

export default function AddQualityReportForm({
  onSubmit,
  onCancel,
  defaultValues = { parameters: dummyQualityMasterParams },
}: {
  onSubmit: SubmitHandler<any>;
  onCancel?: () => void;
  defaultValues?: any;
}) {
  const form = useForm<any>({
    resolver: zodResolver(Schema),
    defaultValues,
  });

  const params = form.watch("parameters") || [];

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
      {/* Parameters Section */}
      <h3 className="text-lg font-semibold">Quality Parameters</h3>

      {params.map((_: any, index: Key | null | undefined) => (
        <div key={index} className="flex gap-4 items-center mb-2">
          <Input
            placeholder="Parameter Name"
            {...form.register(`parameters.${index}.name`)}
          />
          <Input
            placeholder="Value"
            {...form.register(`parameters.${index}.value`)}
          />
          <input type="checkbox" {...form.register(`parameters.${index}.flag`)} />
        </div>
      ))}

      {/* Add More Parameter Button */}
      <Button
        type="button"
        className="bg-blue-600 hover:bg-blue-700"
        onClick={() =>
          form.setValue("parameters", [
            ...params,
            { name: "", value: "", flag: false },
          ])
        }
      >
        + Add Parameter
      </Button>

      {/* Form Actions */}
      <div className="flex gap-4 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 text-white hover:bg-blue-700">
          Submit
        </Button>
      </div>
    </form>
  );
}
