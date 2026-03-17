import { Button } from "@/components/ui/button";

interface DisposeViewFormProps {
  data: any;
  onEdit: () => void;
  onBack: () => void;
  itemTypeName: string;
}

export default function InventoryDisposeViewForm({
  data,
  onBack,
  itemTypeName,
}: DisposeViewFormProps) {
  if (!data) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Stock Information</h2>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          Download Excel
        </Button>
      </div>

      {/* General */}
      <div>
        <h3 className="text-xl font-semibold mb-4">General</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <div className="text-sm text-gray-500">Item Code</div>
            <div className="text-lg">{data?.item_code || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Item Name</div>
            <div className="text-lg">{data?.name || data?.Name || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Disposed Quantity</div>
            <div className="text-lg">{data?.gross_amount || data?.Quantity || data?.quantity || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Type of Material</div>
            <div className="text-lg">{itemTypeName}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Stock Type</div>
            <div className="text-lg">Disposed</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">UOM</div>
            <div className="text-lg">{data?.unit_of_measurement || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Location</div>
            <div className="text-lg">{data?.inward_location || data?.Location || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Self Batch No</div>
            <div className="text-lg">{data?.self_batch_no || data?.["Batch No."] || "N/A"}</div>
          </div>
          <div>
            <div className="text-sm text-gray-500">Entry Date</div>
            <div className="text-lg">
              {data?.inward_date ? new Date(data.inward_date).toISOString() : "N/A"}
            </div>
          </div>
        </div>
        
        <div className="mt-6">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
        </div>
      </div>
    </div>
  );
}
