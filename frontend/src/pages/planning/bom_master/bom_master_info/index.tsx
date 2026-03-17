import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LabelItem from "@/components/labelItem";
import Spinner from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Pencil, ChevronLeft } from "lucide-react";

interface Material {
  id: string;
  name: string;
  quantity: number;
  unit?: string;
}

export default function BomMasterInfo() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [bom, setBom] = useState<any | null>(null);
  const [materials, setMaterials] = useState<Material[]>([]);

  useEffect(() => {
    // Static dummy BOM master data
    setLoading(true);
    const dummyBom = {
      id: id || "BM-001",
      name: "Master BOM A",
      description: "This BOM master defines the main product assembly.",
      createdBy: "Admin",
      createdAt: new Date().toLocaleDateString(),
    };

    const dummyMaterials: Material[] = [
      { id: "RM-001", name: "Steel Rod", quantity: 10, unit: "pcs" },
      { id: "RM-002", name: "Aluminium Plate", quantity: 4, unit: "sheets" },
      { id: "RM-003", name: "Screws (M4)", quantity: 40, unit: "pcs" },
      { id: "RM-004", name: "Washer", quantity: 40, unit: "pcs" },
    ];

    const t = setTimeout(() => {
      setBom(dummyBom);
      setMaterials(dummyMaterials);
      setLoading(false);
    }, 250);

    return () => clearTimeout(t);
  }, [id]);

  const handleEdit = () => {
    if (!bom) return;
    // placeholder edit route — adjust if you want a different path
    navigate(`/planning/bom_master/edit/${bom.id}`);
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <Spinner />
      </div>
    );
  }

  if (!bom) {
    return (
      <div className="p-8">
        <h1 className="text-2xl">BOM Master not found</h1>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">BOM Master Information</h1>
          <p className="text-gray-500 mt-1">{bom.name}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex gap-x-2 items-center"
          >
            <ChevronLeft className="w-4" /> Back
          </Button>
          
        </div>
      </div>

      {/* General Information removed - showing only Raw Materials per request */}

      {/* Raw Materials Section */}
      <div>
        <h2 className="text-xl font-medium py-3 pt-2">Raw Materials</h2>
        {materials.length === 0 ? (
          <div className="p-4 text-gray-500 text-center border rounded-md bg-gray-50">
            No raw materials added for this BOM master.
          </div>
        ) : (
          <div className="space-y-4">
            {materials.map((material) => (
              <div key={material.id} className="border rounded-md overflow-hidden">
                <div className="bg-gray-50 p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-medium">{material.name}</h3>
                    <div className="text-sm text-gray-500">ID: {material.id}</div>
                  </div>
                  <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">Quantity: {material.quantity} {material.unit || ''}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
