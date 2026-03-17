import {
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Pencil,
  ClipboardList,
  Truck,
  Factory,
  SlidersHorizontal,
  LogIn,
  LogOut,
  Warehouse,
  Package,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { WOServiceTable } from "@/components/tables/WOServiceTable";
import { Cols } from "./Cols";
import WorkorderInfoCloseDialog from "@/components/forms/wo_grn";
import {
  getWorkorderWithDetails,
  getServicesByWorkOrderNumber,
  deleteService,
} from "@/lib/api";
import { toast } from "sonner";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function WorkorderInfo() {
  // --- States and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [rawMaterialDialogOpen, setRawMaterialDialogOpen] = useState(false);
  const [viewGRNDialogOpen, setViewGRNDialogOpen] = useState(false);
  const [editGRNDialogOpen, setEditGRNDialogOpen] = useState(false);
  const [selectedGrn, setSelectedGrn] = useState<any>(null);

  // --- Data Fetching (Unchanged) ---
  const {
    data: workorder,
    isLoading: isLoadingWorkorder,
    error: workorderError,
  } = useQuery(
    ["workorder-details", id],
    () => getWorkorderWithDetails(id as string),
    {
      enabled: !!id,
      onError: (err: any) => {
        console.error("Error fetching workorder:", err);
        toast.error(
          `Failed to fetch workorder: ${err?.message || "Unknown error"}`
        );
      },
    }
  );

  const { data: services, isLoading: isLoadingServices } = useQuery(
    ["workorder-services", workorder?.wo_number],
    () => getServicesByWorkOrderNumber(workorder?.wo_number),
    {
      enabled: !!workorder?.wo_number,
      onError: (err: any) => {
        console.error("Error fetching services:", err);
      },
    }
  );

  // --- Mutations and Handlers (Unchanged) ---
  const deleteServiceMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: () => {
      toast.success("Service deleted successfully");
      queryClient.invalidateQueries([
        "workorder-services",
        workorder?.wo_number,
      ]);
      queryClient.invalidateQueries(["workorder-details", id]);
    },
    onError: (err: any) => {
      toast.error(`Failed to delete service: ${err?.message || "Unknown error"}`);
    },
  });

  const cols = Cols(onTableEdit, onTableDelete);

  function onTableEdit(id: string) {
    navigate(`/planning/workorder/service/edit/${id}`);
  }

  function onTableDelete(id: string) {
    if (window.confirm("Are you sure you want to delete this service?")) {
      deleteServiceMutation.mutate(id);
    }
  }

  const handleViewGrn = (grn: any) => {
    setSelectedGrn(grn);
    setViewGRNDialogOpen(true);
  };

  const handleEditGrn = () => {
    setViewGRNDialogOpen(false);
    setEditGRNDialogOpen(true);
  };

  // --- Themed Loading State ---
  if (isLoadingWorkorder) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Workorder...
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
  if (workorderError || !workorder) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Workorder
                </h1>
                <p className="text-gray-600 mt-1">
                  An error occurred while fetching data.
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
                  Failed to load work order data.
                </p>
                <Button
                  onClick={() => navigate("/planning/workorder")}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  Return to Work Orders
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Data Processing (Unchanged) ---
  const stepData = workorder.step_id
    ? {
        step_name: workorder.step_name,
        step_order: workorder.step_order,
        inhouse: workorder.inhouse || "No",
        parameter_qty: workorder.parameter_qty,
        uom: workorder.uom,
        step_status: workorder.step_status,
        inhouse_location_area_operator_name:
          workorder.inhouse_location_area_operator_name,
        inhouse_start_date: workorder.inhouse_start_date,
        inhouse_end_date: workorder.inhouse_end_date,
        wo_number: workorder.wo_number,
        wo_date: workorder.wo_date,
        contractor_name: workorder.contractor_name,
        mat_dispatch_date: workorder.mat_dispatch_date,
        mat_received_date: workorder.mat_received_date,
      }
    : null;

  const stepParameters =
    workorder.step_parameters?.filter(
      (p: { production_parameter_type: string }) =>
        p.production_parameter_type === "step"
    ) || [];
  const inputParameters =
    workorder.step_parameters?.filter(
      (p: { production_parameter_type: string }) =>
        p.production_parameter_type === "stage_input"
    ) || [];
  const outputParameters =
    workorder.step_parameters?.filter(
      (p: { production_parameter_type: string }) =>
        p.production_parameter_type === "stage_output"
    ) || [];
  const stageInputItems =
    workorder.step_items?.filter(
      (item: { item_type: string }) => item.item_type === "stage_input"
    ) || [];
  const stageOutputItems =
    workorder.step_items?.filter(
      (item: { item_type: string }) => item.item_type === "stage_output"
    ) || [];

  // --- Themed JSX ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Workorder Information
                </h1>
                <p className="text-gray-600 mt-1">
                  WO Number: {workorder.wo_number || "N/A"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={() =>
                  navigate(`/planning/workorder/edit/${workorder.wo_id}`)
                }
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Pencil className="w-4 h-4" />
                Edit
              </Button>

              {workorder.status === "Open" ? (
                <Button
                  onClick={() => setCloseDialogOpen(true)}
                  className="gap-2 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 shadow-lg transition-all duration-200 hover:shadow-xl"
                >
                  Close Workorder
                </Button>
              ) : workorder.grns && workorder.grns.length > 0 ? (
                <Button
                  onClick={() => handleViewGrn(workorder.grns[0])}
                  className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                >
                  View GRN
                </Button>
              ) : (
                <Button
                  onClick={() => setCloseDialogOpen(true)}
                  className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                >
                  Open Workorder
                </Button>
              )}

              <Button
                onClick={() => setRawMaterialDialogOpen(true)}
                className="gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Warehouse className="w-4 h-4" />
                View Raw Material
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* Workorder Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Workorder Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Contractor and order information
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* --- Themed Data Items --- */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Contractor ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.contractor_id}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Contractor Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.contractor_name}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Address
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.address || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Email</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.email || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">GSTIN</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.gstin || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Total Amount
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {formatCurrency(workorder.total || 0)}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    GST Rate
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.gst}%
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Total Amount with GST
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {formatCurrency(workorder.grand_total || 0)}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    WO Number
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.wo_number}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    WO Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {formatDate(workorder.wo_date)}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Sales Order Number
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.sales_order_number || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Price Basis
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.price_basis || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Start Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {formatDate(workorder.start_date)}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    End Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {formatDate(workorder.end_date)}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Plan ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.plan_id || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Delivery Schedule
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.delivery_schedule || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Payment Terms
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.payment_terms || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Transportation
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.transportation || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Status
                  </h3>
                </div>
                <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      workorder.status === "Open"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {workorder.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Truck className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Shipping Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Delivery and contact information
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Name</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.shipping_name || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Address
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.shipping_address || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Contact No.
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.shipping_contact_no || "-"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Email</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {workorder.shipping_email || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Production Step Card */}
        {stepData && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Factory className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Production Step Details
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Associated manufacturing step
                  </p>
                </div>
              </div>
            </div>
            <div className="p-8 space-y-6">
              {/* Step Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Step Name
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.step_name}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Step Order
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.step_order}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Location Type
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.inhouse === "Yes" ? "In-house" : "External"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Quantity
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {`${stepData.parameter_qty || 0} ${stepData.uom || ""}`}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Status
                    </h3>
                  </div>
                  <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                        stepData.step_status === "completed"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {stepData.step_status}
                    </span>
                  </div>
                </div>
              </div>

              {/* In-house / External Details */}
              {stepData.inhouse === "Yes" ? (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 pt-4 border-t">
                    In-house Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Operator/Location
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {stepData.inhouse_location_area_operator_name || "-"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Start Date
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {formatDate(stepData.inhouse_start_date)}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          End Date
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {formatDate(stepData.inhouse_end_date)}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 pt-4 border-t">
                    External Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          WO Number
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {stepData.wo_number || "-"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          WO Date
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {formatDate(stepData.wo_date)}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Contractor Name
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {stepData.contractor_name || "-"}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Material Dispatch Date
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {formatDate(stepData.mat_dispatch_date)}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <h3 className="text-sm font-semibold text-gray-700">
                          Material Receive Date
                        </h3>
                      </div>
                      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                        {formatDate(stepData.mat_received_date)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step Parameters Card */}
        {stepParameters.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Production Parameters
                  </h2>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Parameter
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {stepParameters.map((p: any) => (
                      <tr
                        key={p.production_parameter_id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">{p.param_name}</td>
                        <td className="px-4 py-3">{p.param_value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Stage Material Inputs Card */}
        {inputParameters.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <LogIn className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Stage Material Inputs
                  </h2>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Material
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Actual Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {inputParameters.map((p: any) => (
                      <tr
                        key={p.production_parameter_id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">{p.param_name}</td>
                        <td className="px-4 py-3">{p.param_value}</td>
                        <td className="px-4 py-3">{p.actual_value || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Stage Material Outputs Card */}
        {outputParameters.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <LogOut className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Stage Material Outputs
                  </h2>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Material
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Actual Value
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {outputParameters.map((p: any) => (
                      <tr
                        key={p.production_parameter_id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">{p.param_name}</td>
                        <td className="px-4 py-3">{p.param_value}</td>
                        <td className="px-4 py-3">{p.actual_value || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Service Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Service Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Services included in this work order
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            {isLoadingServices ? (
              <div className="flex justify-center items-center py-10">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            ) : (
              <WOServiceTable
                columns={cols as any}
                data={services || []}
                onAddItem={() =>
                  navigate(
                    `/planning/workorder/service/add/${workorder.wo_number}`
                  )
                }
              />
            )}
          </div>
        </div>
      </div>

      {/* --- Themed Dialogs --- */}

      {/* Raw Material Dialog */}
      <Dialog
        open={rawMaterialDialogOpen}
        onOpenChange={setRawMaterialDialogOpen}
      >
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Warehouse className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Raw Materials
                </DialogTitle>
              </div>
              <button
                onClick={() => setRawMaterialDialogOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 p-4 rounded-lg border">
                <h3 className="font-semibold mb-2 text-gray-800">
                  Stage Input
                </h3>
                {stageInputItems.length > 0 ? (
                  <ul className="list-disc pl-6 space-y-1 text-gray-700">
                    {stageInputItems.map((item: any) => (
                      <li key={item.item_id}>{item.item_name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">
                    No stage input materials available
                  </p>
                )}
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border">
                <h3 className="font-semibold mb-2 text-gray-800">
                  Stage Output
                </h3>
                {stageOutputItems.length > 0 ? (
                  <ul className="list-disc pl-6 space-y-1 text-gray-700">
                    {stageOutputItems.map((item: any) => (
                      <li key={item.item_id}>{item.item_name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">
                    No stage output materials available
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              onClick={() => setRawMaterialDialogOpen(false)}
              className="gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View GRN Dialog */}
      {selectedGrn && (
        <Dialog open={viewGRNDialogOpen} onOpenChange={setViewGRNDialogOpen}>
          <DialogContent className="sm:max-w-4xl p-0 overflow-hidden rounded-2xl">
            <DialogHeader className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-white" />
                  </div>
                  <DialogTitle className="text-lg font-semibold text-white">
                    GRN Information
                  </DialogTitle>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={handleEditGrn}
                    className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit GRN
                  </Button>
                  <button
                    onClick={() => setViewGRNDialogOpen(false)}
                    className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </DialogHeader>

            <div className="p-8 space-y-6">
              {/* GRN Details Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  GRN Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        GRN No
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {selectedGrn.grn_number}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Date
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {formatDate(selectedGrn.grn_date)}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Contractor Name
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {workorder.contractor_name}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        WO Number
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {workorder.wo_number}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        GRN Status
                      </h3>
                    </div>
                    <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                          selectedGrn.status === "Accepted"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {selectedGrn.status}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Work Order Status
                      </h3>
                    </div>
                    <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                          workorder.status === "Open"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                        }`}
                      >
                        {workorder.status}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2 md:col-span-3">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Remarks
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {selectedGrn.remarks || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* GRN Items Section */}
              {selectedGrn.items && selectedGrn.items.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    GRN Items
                  </h3>
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-100">
                        <tr>
                          <th className="px-4 py-3 text-left font-semibold text-gray-700">
                            Item Name
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">
                            Ordered Qty
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">
                            Received Qty
                          </th>
                          <th className="px-4 py-3 text-right font-semibold text-gray-700">
                            Accepted Qty
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {selectedGrn.items.map((item: any) => (
                          <tr key={item.item_id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">{item.item_name}</td>
                            <td className="px-4 py-3 text-right">
                              {item.ordered_qty}
                            </td>
                            <td className="px-4 py-3 text-right">
                              {item.received_qty}
                            </td>
                            <td
                              className={`px-4 py-3 text-right font-medium ${
                                item.accepted_qty < item.received_qty
                                  ? "text-orange-600"
                                  : "text-green-600"
                              }`}
                            >
                              {item.accepted_qty}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="bg-gray-50 px-6 py-4">
              <Button
                onClick={() => setViewGRNDialogOpen(false)}
                className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700"
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Imported Dialogs */}
      <WorkorderInfoCloseDialog
        isOpen={closeDialogOpen}
        onClose={() => setCloseDialogOpen(false)}
        woId={workorder.wo_id}
        woNumber={workorder.wo_number}
        stageOutputItems={stageOutputItems}
      />

      {selectedGrn && (
        <WorkorderInfoCloseDialog
          isOpen={editGRNDialogOpen}
          onClose={() => setEditGRNDialogOpen(false)}
          woId={workorder.wo_id}
          woNumber={workorder.wo_number}
          stageOutputItems={stageOutputItems}
          defaultValues={selectedGrn}
          isEditMode={true}
        />
      )}
    </div>
  );
}