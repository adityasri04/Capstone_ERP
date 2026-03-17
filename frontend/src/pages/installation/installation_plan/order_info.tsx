import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // Corrected import
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Trash2,
  Search,
  Settings,
  Loader2,
  ClipboardCheck,
  FileText,
  Package,
  X,
} from "lucide-react"; // Added icons
import {
  getSalesOrderById,
  getInstallationItemsBySalesOrder,
  updateInstallationStatus,
  getInstallationSteps,
  addInstallationStep,
} from "@/lib/api";

// --- Interfaces (Unchanged) ---
interface OrderItem {
  id: number;
  item_master_id: number;
  type: string;
  name: string;
  code?: string;
  hsn_code?: string;
  model_no?: string;
  specification?: string;
  status: "ready to dispatch" | "dispatched" | "installation completed";
  quantity?: number;
  installationSteps?: string[];
}

export default function InstallationPlanOrderInfo() {
  // --- States and Hooks (Unchanged) ---
  const { orderId } = useParams();
  const navigate = useNavigate(); // Initialize useNavigate
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [orderInfo, setOrderInfo] = useState<any>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);
  const [installationSteps, setInstallationSteps] = useState<string[]>([""]);

  // --- Data Fetching and Logic (Unchanged) ---
  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  async function fetchOrderDetails() {
    try {
      setLoading(true);

      const order = await getSalesOrderById(orderId!);
      console.log("Sales order data:", order);
      setOrderInfo(order.payload || order);

      const installationItems = await getInstallationItemsBySalesOrder(
        Number(orderId)
      );
      console.log("Installation items:", installationItems);

      const mappedItems = (installationItems || []).map((item: any) => ({
        id: item.installation_id || 0,
        item_master_id: item.item_master_id,
        type: item.item_type || "Unknown",
        name: item.item_name || "Unknown",
        code: item.item_code || "",
        hsn_code: item.hsn_code || "",
        model_no: item.model_no || "",
        specification: item.specification || "",
        status: item.installation_status || "ready to dispatch",
        quantity: item.quantity || 0,
        installationSteps: [],
      }));

      setItems(mappedItems);
    } catch (error) {
      console.error("Error fetching order details:", error);
      toast.error("Failed to load order details");
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(
    itemId: number,
    newStatus: "ready to dispatch" | "dispatched"
  ) {
    if (itemId === 0 || !itemId) {
      toast.error("Cannot update status: Installation record not found");
      return;
    }

    try {
      await updateInstallationStatus(itemId, newStatus);
      const updatedItems = items.map((item) =>
        item.id === itemId ? { ...item, status: newStatus } : item
      );
      setItems(updatedItems);
      toast.success("Status updated successfully");
    } catch (error) {
      console.error("Error updating status:", error);
      toast.error("Failed to update status");
    }
  }

  async function handleInstallation(item: OrderItem) {
    if (item.status === "ready to dispatch") {
      toast.warning("Please dispatch this item first");
      return;
    }

    setSelectedItem(item);

    try {
      const steps = await getInstallationSteps(item.id);
      setInstallationSteps(
        steps.length > 0 ? steps.map((s: { parameter: any }) => s.parameter) : [""]
      );
    } catch (error) {
      console.error("Error fetching installation steps:", error);
      setInstallationSteps([""]);
    }

    setIsModalOpen(true);
  }

  async function saveInstallationSteps() {
    if (!selectedItem) return;

    const validSteps = installationSteps.filter((step) => step.trim() !== "");
    if (validSteps.length === 0) {
      toast.error("Please add at least one step");
      return;
    }

    try {
      for (const step of validSteps) {
        await addInstallationStep(selectedItem.id, step);
      }
      toast.success("Installation steps saved successfully");
      setIsModalOpen(false);
      setSelectedItem(null);
      fetchOrderDetails();
    } catch (error) {
      console.error("Error saving installation steps:", error);
      toast.error("Failed to save installation steps");
    }
  }

  function addStep() {
    setInstallationSteps([...installationSteps, ""]);
  }

  function removeStep(index: number) {
    const newSteps = installationSteps.filter((_, i) => i !== index);
    setInstallationSteps(newSteps);
  }

  function updateStep(index: number, value: string) {
    const newSteps = [...installationSteps];
    newSteps[index] = value;
    setInstallationSteps(newSteps);
  }

  const filteredItems = items.filter(
    (item) =>
      (item.name?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.type?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (item.code?.toLowerCase() || "").includes(searchTerm.toLowerCase())
  );

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Order Details...
                </h1>
                <p className="text-gray-600 mt-1">
                  Please wait while we fetch the details
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
                <p className="text-gray-600">Loading details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Error State ---
  if (!orderInfo) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Order
                </h1>
                <p className="text-gray-600 mt-1">
                  This order could not be found.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex flex-col justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <p className="text-red-600 font-medium mb-4">
                  Failed to load order information.
                </p>
                <Button
                  onClick={() => navigate(-1)}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  Go Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <ClipboardCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Order Information
              </h1>
              <p className="text-gray-600 mt-1">
                View and manage installation order details
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Customer and order details
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Sales Order ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {orderInfo.sales_closed_order_id}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Customer Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {orderInfo.customer_name}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Date</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {new Date(orderInfo.date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Item Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Item Details
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Manage installation plan for items
                  </p>
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search items..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full md:w-64 border-gray-300"
                />
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-100">
                    <TableHead className="font-semibold text-gray-700">
                      Item Name
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Code
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Type
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Model No
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Quantity
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      Status
                    </TableHead>
                    <TableHead className="text-right font-semibold text-gray-700">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-12">
                        <p className="text-gray-500 font-medium">
                          No items found matching your search.
                        </p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredItems.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="font-semibold text-gray-800">
                          {item.name}
                        </TableCell>
                        <TableCell>{item.code}</TableCell>
                        <TableCell>{item.type}</TableCell>
                        <TableCell>{item.model_no}</TableCell>
                        <TableCell className="font-medium">
                          {item.quantity}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={item.status}
                            onValueChange={(value) =>
                              handleStatusChange(
                                item.id,
                                value as "ready to dispatch" | "dispatched"
                              )
                            }
                            disabled={
                              item.status === "installation completed" ||
                              item.id === 0
                            }
                          >
                            <SelectTrigger className="w-44 border-gray-300">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ready to dispatch">
                                Ready to Dispatch
                              </SelectItem>
                              <SelectItem value="dispatched">
                                Dispatched
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            onClick={() => handleInstallation(item)}
                            disabled={item.status === "ready to dispatch"}
                            className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-400"
                          >
                            <Plus className="h-4 w-4" />
                            Add Plan
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>

        {/* Themed Installation Steps Modal */}
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-2xl p-0 overflow-hidden rounded-2xl">
            <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Settings className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <DialogTitle className="text-lg font-semibold text-white">
                      Installation Plan
                    </DialogTitle>
                    <p className="text-sm text-blue-100">
                      {selectedItem?.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </DialogHeader>

            <div className="p-6 space-y-3 max-h-[400px] overflow-y-auto">
              {installationSteps.map((step, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-white font-bold text-sm">
                      {index + 1}
                    </span>
                  </div>
                  <Input
                    placeholder={`Step ${index + 1}`}
                    value={step}
                    onChange={(e) => updateStep(index, e.target.value)}
                    className="flex-1 border-gray-300"
                  />
                  {installationSteps.length > 1 && (
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => removeStep(index)}
                      className="flex-shrink-0 bg-gradient-to-r from-red-500 to-rose-600 text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                variant="outline"
                onClick={addStep}
                className="w-full border-gray-300 text-gray-700 hover:bg-gray-100 mt-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Step
              </Button>
            </div>

            <DialogFooter className="bg-gray-50 px-6 py-4">
              <Button
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={saveInstallationSteps}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
              >
                Save Steps
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}