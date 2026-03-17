import { useState, useEffect } from "react";
import { SubmitHandler, useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { useQuery } from "react-query";
import { searchItemMaster } from "@/lib/api";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { ItemMaster } from "@/types/quality_management";

const QualityMasterSchema = z.object({
  selectedItem: z.object({
    item_id: z.number(),
    item_name: z.string(),
    item_code: z.string().optional(),
    hsn_code: z.string().optional().nullable(),
    model_no: z.string().optional().nullable(),
    specification: z.string().optional().nullable(),
  }),
  parameters: z.array(
    z.object({
      name: z.string().min(1, "Parameter name is required"),
      value: z.string().optional(),
    })
  ).min(1, "At least one parameter is required"),
});


type QualityMasterFormValues = z.infer<typeof QualityMasterSchema>;

export default function AddQualityMasterForm({
  onSubmit,
  onCancel,
  defaultValues = {
    selectedItem: {
      item_id: 0,
      item_name: "",
      item_code: "",
    },
    parameters: [{ name: "", value: "" }],
  },
  isSubmitting = false,
}: {
  onSubmit: SubmitHandler<QualityMasterFormValues>;
  onCancel?: () => void;
  defaultValues?: Partial<QualityMasterFormValues>;
  isSubmitting?: boolean;
}) {
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState<string>("");

  // Debounce search term
  useEffect(() => {
    const handler = setTimeout(() => {
      if (searchTerm && searchTerm.length >= 2) {
        setDebouncedSearchTerm(searchTerm);
      }
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  // Fetch items based on search term
  const { data: searchResults, isLoading: isSearching } = useQuery(
    ["item-master-search", debouncedSearchTerm],
    () => searchItemMaster(debouncedSearchTerm),
    {
      enabled: debouncedSearchTerm.length >= 2,
    }
  );

  const form = useForm<QualityMasterFormValues>({
    resolver: zodResolver(QualityMasterSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    name: "parameters",
    control: form.control,
  });

  // Get the selected item
  const selectedItem = form.watch("selectedItem");

  // Handle item selection
  const handleItemSelection = (item: ItemMaster) => {
    form.setValue("selectedItem", {
      item_id: item.item_id,
      item_name: item.item_name || "",
      item_code: item.item_code ?? undefined,
      hsn_code: item.hsn_code ?? undefined,
      model_no: item.model_no ?? undefined,
      specification: item.specification ?? undefined,
    });
    setSearchTerm(item.item_name || "");
  };

  // Add new parameter field
  const addParameter = () => {
    append({ name: "", value: "" });
  };

  const isEditMode = !!defaultValues?.selectedItem?.item_id;


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-4">
        {/* Item Search */}
        <div className="space-y-6 border p-6 rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Select Item</h2>
          
          <FormField
    control={form.control}
    name="selectedItem"
    render={() => (
      <FormItem className="flex flex-col">
        {!isEditMode ? (
          <>
            <FormLabel>Search Item*</FormLabel>
            <div className="relative">
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by item name or code (min 2 characters)"
                className="w-full"
              />
              {isSearching && (
                <Loader2 className="h-4 w-4 animate-spin absolute right-3 top-3" />
              )}
            </div>

            {/* Search Results */}
            {searchTerm.length >= 2 && searchResults && searchResults.length > 0 && (
              <div className="max-h-60 overflow-auto mt-1 bg-white border rounded-md shadow-lg">
                <ul className="py-1">
                  {searchResults.map((item: ItemMaster) => (
                    <li
                      key={item.item_id}
                      className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex justify-between"
                      onClick={() => handleItemSelection(item)}
                    >
                      <span>{item.item_name}</span>
                      <span className="text-gray-500">{item.item_code}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        ) : null}

        {/* Selected Item Display */}
        {selectedItem && selectedItem.item_id > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-md">
            <h3 className="font-medium mb-2">
              {isEditMode ? "Item Details" : "Selected Item Details"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="font-medium">ID:</span> {selectedItem.item_id}
              </div>
              <div>
                <span className="font-medium">Name:</span> {selectedItem.item_name}
              </div>
              <div>
                <span className="font-medium">Code:</span> {selectedItem.item_code || '-'}
              </div>
              <div>
                <span className="font-medium">HSN:</span> {selectedItem.hsn_code || '-'}
              </div>
              <div>
                <span className="font-medium">Model:</span> {selectedItem.model_no || '-'}
              </div>
              <div>
                <span className="font-medium">Specification:</span> {selectedItem.specification || '-'}
              </div>
            </div>
          </div>
        )}
        <FormMessage />
      </FormItem>
    )}
  />
</div>

        {/* Parameters Section */}
        <div className="space-y-6 border p-6 rounded-lg">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">Parameters</h2>
            <Button
              type="button"
              variant="outline"
              onClick={addParameter}
              className="flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Parameter
            </Button>
          </div>

          {fields.length === 0 ? (
            <div className="text-center p-4 text-gray-500">
              No parameters added. Click "Add Parameter" to begin.
            </div>
          ) : (
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  <div className="md:col-span-5">
                    <FormField
                      control={form.control}
                      name={`parameters.${index}.name`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Parameter Name*</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Parameter Name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="md:col-span-5">
                    <FormField
                      control={form.control}
                      name={`parameters.${index}.value`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expected Value</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Expected Value" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="md:col-span-2 flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:text-red-800 hover:bg-red-50"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}