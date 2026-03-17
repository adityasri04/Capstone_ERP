import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Step {
  no: number;
  stepName: string;
}

export default function AddActivityForm({
  onSubmit,
  onCancel,
  isSubmitting,
  defaultValues,
}: {
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  defaultValues?: { activityName?: string; steps?: Step[] };
}) {
  // accept optional defaultValues for edit mode
  const [activityName, setActivityName] = useState<string>(defaultValues?.activityName ?? "");
  const [steps, setSteps] = useState<Step[]>(
    defaultValues?.steps && defaultValues.steps.length > 0 ? defaultValues.steps : [{ no: 1, stepName: "" }]
  );

  // sync when defaultValues change
  useEffect(() => {
    if (!defaultValues) return;
    setActivityName(defaultValues.activityName ?? "");
    setSteps(defaultValues.steps && defaultValues.steps.length > 0 ? defaultValues.steps : [{ no: 1, stepName: "" }]);
  }, [defaultValues]);

  const addStep = () => setSteps([...steps, { no: steps.length + 1, stepName: "" }]);

  const updateStep = (index: number, value: string) => {
    const updatedSteps = [...steps];
    updatedSteps[index].stepName = value;
    setSteps(updatedSteps);
  };

  const removeStep = (index: number) => {
    const updated = steps.filter((_, i) => i !== index).map((s, i) => ({ ...s, no: i + 1 }));
    setSteps(updated.length ? updated : [{ no: 1, stepName: "" }]);
  };

  const handleSubmit = () => {
    if (!activityName.trim()) return alert("Activity name is required");
    // Ensure step numbers are in sync before submit
    const payloadSteps = steps.map((s, i) => ({ ...s, no: i + 1 }));
    onSubmit({ activityName, steps: payloadSteps });
  };

  return (
    <div className="space-y-6">
      {/* Activity name */}
      <div>
        <label className="font-medium">Step Name</label>
        <Input
          value={activityName}
          onChange={(e) => setActivityName(e.target.value)}
          placeholder="Enter step name"
        />
      </div>

      {/* Steps Section */}
      <div className="space-y-3">
        <label className="font-medium">Activity</label>

        {steps.map((step, index) => (
          <div key={index} className="flex items-center gap-3">
            <Input
              value={index + 1}
              readOnly
              className="w-20 text-center"
              aria-label={`Step number ${index + 1}`}
            />
            <Input
              placeholder={`Activity ${index + 1} name`}
              value={step.stepName}
              onChange={(e) => updateStep(index, e.target.value)}
            />
            <Button
              type="button"
              variant="destructive"
              onClick={() => removeStep(index)}
            >
              Remove
            </Button>
          </div>
        ))}

        <Button type="button" variant="secondary" onClick={addStep}>
          + Add Activity
        </Button>
      </div>

      {/* Action buttons */}
      <div className="flex gap-4 mt-6">
        <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : "Save"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
