import { RouterProvider, redirect, createBrowserRouter } from "react-router-dom";
import Home from "./pages/home";
// import { createBrowserRouter } from "react-router-dom";
import Layout from "./layout";
import Login from "./pages/login";
import AdminLogin from "./pages/admin_login";
import ResetPassword from "./pages/reset_password";
import ForgotPassword from "./pages/forgot_password";
import Users from "./pages/users";
import UsersAdd from "./pages/users_add";
import UsersEdit from "./pages/users_edit";
import UsersInformation from "./pages/users_information";
import Roles from "./pages/roles";
import RolesAdd from "./pages/roles/add";
import RolesEdit from "./pages/roles/edit";
import RolesInformation from "./pages/roles/information";
import { useAppSelector } from "./app/hooks";
import Profile from "./pages/profile";
import Settings from "./pages/settings";
import EditCompanyInformation from "./pages/settings/editDetails";

import Locations from "./pages/locations";
import LocationAdd from "./pages/location_add";
import LocationEdit from "./pages/location_edit";
import LocationInformation from "./pages/location_information";

import IM_ProductFormulation from "@/pages/item_master/product_formulation_add";
import RawMaterial from "./pages/item_master/raw_material";
import AddRawMaterial from "./pages/item_master/raw_material_add";
import RawMaterialEdit from "./pages/item_master/raw_material_edit";
import RawMaterialInfo from "./pages/item_master/raw_material_info";
import PackingMaterial from "./pages/item_master/packing_material";
import FinishedGoods from "./pages/item_master/finished_goods";
import PackedGoods from "./pages/item_master/packed_goods";
import PackingMaterialEdit from "./pages/item_master/packing_material_edit";
import AddPackingMaterial from "./pages/item_master/packing_material_add";
import FinishedGoodInfo from "./pages/item_master/finished_goods_info";
import FinishedGoodsEdit from "./pages/item_master/finished_goods_edit";
import PackedGoodInfo from "./pages/item_master/packed_goods_info";
import PackedGoodsEdit from "./pages/item_master/packed_goods_edit";
import AddPackedGoods from "./pages/item_master/packed_goods_add";
import AddFinishedGoods from "./pages/item_master/finished_goods_add";
import PackingMaterialInfo from "./pages/item_master/packing_material_info";
import StandardGoods from "./pages/item_master/standard_goods";
import AddStandardGoods from "./pages/item_master/standard_goods_add";
import StandardGoodsInfo from "./pages/item_master/standard_goods_info";
import StandardGoodsEdit from "./pages/item_master/standard_goods_edit";
import InternalConsumables from "./pages/item_master/internal_consumables";
import AddInternalConsumables from "./pages/item_master/internal_consumables_add";
import InternalConsumablesInfo from "./pages/item_master/internal_consumables_info";
import InternalConsumablesEdit from "./pages/item_master/internal_consumables_edit";
import SubAssemblyGoods from "./pages/item_master/sub_assembly_goods";
import AddSubAssemblyGoods from "./pages/item_master/sub_assembly_goods_add";
import SubAssemblyGoodsInfo from "./pages/item_master/sub_assembly_goods_info";
import SubAssemblyGoodsEdit from "./pages/item_master/sub_assembly_goods_edit";
import SemiFurnishedGoods from "./pages/item_master/semi_furnished_goods";
import AddSemiFurnishedGoods from "./pages/item_master/semi_furnished_goods_add";
import SemiFurnishedGoodsInfo from "./pages/item_master/semi_furnished_goods_info";
import SemiFurnishedGoodsEdit from "./pages/item_master/semi_furnished_goods_edit";
import RawMaterialMain from "./pages/inventory_stock/raw_material/raw_material_main";
import PackingMaterialMain from "./pages/inventory_stock/packing_material/packing_material_main";
import FinishedGoodsMain from "./pages/inventory_stock/finished_goods/finished_goods_main";
import PackedGoodsMain from "./pages/inventory_stock/packed_goods/packed_goods_main";
import StandardGoodsMain from "./pages/inventory_stock/standard_goods/standard_goods_main";
import InternalConsumablesMain from "./pages/inventory_stock/internal_consumables/internal_consumables_main";
import SubAssemblyGoodsMain from "./pages/inventory_stock/sub_assembly_goods/sub_assembly_goods_main";
import SemiFurnishedGoodsMain from "./pages/inventory_stock/semi_furnished_goods/semi_furnished_goods_main";
import RMClosingStockInfo from "./pages/inventory_stock/raw_material/closing_stock/closing_stock_info";
//import RMClosingStockAdd from "./pages/inventory_stock/raw_material/closing_stock/closing_stock_add";
//import RMInwardARAdd from "./pages/inventory_stock/raw_material/inward_ar/inward_ar_add";
import RMUsedAdd from "./pages/inventory_stock/raw_material/used/used_add";
import RMUsedEdit from "./pages/inventory_stock/raw_material/used/used_edit";
import RMDisposedAdd from "./pages/inventory_stock/raw_material/disposed/disposed_add";
import RMDisposedEdit from "./pages/inventory_stock/raw_material/disposed/disposed_edit";
import RMInwardARInfo from "./pages/inventory_stock/raw_material/inward_ar/inward_ar_info";
import RMUsedInfo from "./pages/inventory_stock/raw_material/used/used_info";
import RMDisposedInfo from "./pages/inventory_stock/raw_material/disposed/disposed_info";
import PMClosingStockInfo from "./pages/inventory_stock/packing_material/closing_stock/closing_stock_info";
//import PMClosingStockAdd from "./pages/inventory_stock/packing_material/closing_stock/closing_stock_add";
import PMInwardARInfo from "./pages/inventory_stock/packing_material/inward_ar/inward_ar_info";
import PMInwardARAdd from "./pages/inventory_stock/packing_material/inward_ar/inward_ar_add";
import PMUsedInfo from "./pages/inventory_stock/packing_material/used/used_info";
import PMUsedAdd from "./pages/inventory_stock/packing_material/used/used_add";
import PMDisposedInfo from "./pages/inventory_stock/packing_material/disposed/disposed_info";
import PMDisposedAdd from "./pages/inventory_stock/packing_material/disposed/disposed_add";
import PMDisposedEdit from "./pages/inventory_stock/packing_material/disposed/disposed_edit";
import FGClosingStockInfo from "./pages/inventory_stock/finished_goods/closing_stock/closing_stock_info";
import FGClosingStockAdd from "./pages/inventory_stock/finished_goods/closing_stock/closing_stock_add";
import FGInwardARInfo from "./pages/inventory_stock/finished_goods/inward_ar/inward_ar_info";
import FGInwardARAdd from "./pages/inventory_stock/finished_goods/inward_ar/inward_ar_add";
import FGUsedInfo from "./pages/inventory_stock/finished_goods/used/used_info";
import FGUsedAdd from "./pages/inventory_stock/finished_goods/used/used_add";
import FGDisposedInfo from "./pages/inventory_stock/finished_goods/disposed/disposed_info";
import FGDisposedAdd from "./pages/inventory_stock/finished_goods/disposed/disposed_add";
import FGDisposedEdit from "./pages/inventory_stock/finished_goods/disposed/disposed_edit";
import PGClosingStockInfo from "./pages/inventory_stock/packed_goods/closing_stock/closing_stock_info";
import PGClosingStockAdd from "./pages/inventory_stock/packed_goods/closing_stock/closing_stock_add";
import PGInwardARInfo from "./pages/inventory_stock/packed_goods/inward_ar/inward_ar_info";
import PGInwardARAdd from "./pages/inventory_stock/packed_goods/inward_ar/inward_ar_add";
import PGUsedInfo from "./pages/inventory_stock/packed_goods/used/used_info";
import PGUsedAdd from "./pages/inventory_stock/packed_goods/used/used_add";
import PGDisposedInfo from "./pages/inventory_stock/packed_goods/disposed/disposed_info";
import PGDisposedAdd from "./pages/inventory_stock/packed_goods/disposed/disposed_add";
import PGDisposedEdit from "./pages/inventory_stock/packed_goods/disposed/disposed_edit";
import SGClosingStockInfo from "./pages/inventory_stock/standard_goods/closing_stock/closing_stock_info";
import SGClosingStockAdd from "./pages/inventory_stock/standard_goods/closing_stock/closing_stock_add";
import SGInwardARInfo from "./pages/inventory_stock/standard_goods/inward_ar/inward_ar_info";
import SGInwardARAdd from "./pages/inventory_stock/standard_goods/inward_ar/inward_ar_add";
import SGUsedInfo from "./pages/inventory_stock/standard_goods/used/used_info";
import SGUsedAdd from "./pages/inventory_stock/standard_goods/used/used_add";
import SGDisposedInfo from "./pages/inventory_stock/standard_goods/disposed/disposed_info";
import SGDisposedAdd from "./pages/inventory_stock/standard_goods/disposed/disposed_add";
import SGDisposedEdit from "./pages/inventory_stock/standard_goods/disposed/disposed_edit";
import SGInwardAREdit from "./pages/inventory_stock/standard_goods/inward_ar/inward_ar_edit";
import SGUsedEdit from "./pages/inventory_stock/standard_goods/used/used_edit";
import InwardARAdd from "./pages/inventory_stock/raw_material/inward_ar/inward_ar_add";
import InwardAREdit from "./pages/inventory_stock/raw_material/inward_ar/inward_ar_edit";
import PMInwardAREdit from "./pages/inventory_stock/packing_material/inward_ar/inward_ar_edit/index";
import PMUsedEdit from "./pages/inventory_stock/packing_material/used/used_edit";
import FGInwardAREdit from "./pages/inventory_stock/finished_goods/inward_ar/inward_ar_edit";
import FGUsedEdit from "./pages/inventory_stock/finished_goods/used/used_edit";
import ICClosingStockInfo from "./pages/inventory_stock/internal_consumables/closing_stock/closing_stock_info";
import ICInwardARInfo from "./pages/inventory_stock/internal_consumables/inward_ar/inward_ar_info";
import ICInwardARAdd from "./pages/inventory_stock/internal_consumables/inward_ar/inward_ar_add";
import ICInwardAREdit from "./pages/inventory_stock/internal_consumables/inward_ar/inward_ar_edit";
import ICUsedInfo from "./pages/inventory_stock/internal_consumables/used/used_info";
import ICUsedAdd from "./pages/inventory_stock/internal_consumables/used/used_add";
import ICUsedEdit from "./pages/inventory_stock/internal_consumables/used/used_edit";
import ICDisposedInfo from "./pages/inventory_stock/internal_consumables/disposed/disposed_info";
import ICDisposedAdd from "./pages/inventory_stock/internal_consumables/disposed/disposed_add";
import ICDisposedEdit from "./pages/inventory_stock/internal_consumables/disposed/disposed_edit";
import SAClosingStockInfo from "./pages/inventory_stock/sub_assembly_goods/closing_stock/closing_stock_info";
import SAInwardARAdd from "./pages/inventory_stock/sub_assembly_goods/inward_ar/inward_ar_add";
import SAInwardARInfo from "./pages/inventory_stock/sub_assembly_goods/inward_ar/inward_ar_info";
import SAInwardAREdit from "./pages/inventory_stock/sub_assembly_goods/inward_ar/inward_ar_edit";
import SAUsedInfo from "./pages/inventory_stock/sub_assembly_goods/used/used_info";
import SAUsedAdd from "./pages/inventory_stock/sub_assembly_goods/used/used_add";
import SAUsedEdit from "./pages/inventory_stock/sub_assembly_goods/used/used_edit";
import SADisposedInfo from "./pages/inventory_stock/sub_assembly_goods/disposed/disposed_info";
import SADisposedAdd from "./pages/inventory_stock/sub_assembly_goods/disposed/disposed_add";
import SADisposedEdit from "./pages/inventory_stock/sub_assembly_goods/disposed/disposed_edit";
import SFClosingStockInfo from "./pages/inventory_stock/semi_furnished_goods/closing_sock/closing_stock_info";
import SFInwardARInfo from "./pages/inventory_stock/semi_furnished_goods/inward_ar/inward_ar_info";
import SFInwardARAdd from "./pages/inventory_stock/semi_furnished_goods/inward_ar/inward_ar_add";
import SFInwardAREdit from "./pages/inventory_stock/semi_furnished_goods/inward_ar/inward_ar_edit";
import SFUsedInfo from "./pages/inventory_stock/semi_furnished_goods/used/used_info";
import SFUsedAdd from "./pages/inventory_stock/semi_furnished_goods/used/used_add";
import SFUsedEdit from "./pages/inventory_stock/semi_furnished_goods/used/used_edit";
import SFDisposedInfo from "./pages/inventory_stock/semi_furnished_goods/disposed/disposed_info";
import SFDisposedAdd from "./pages/inventory_stock/semi_furnished_goods/disposed/disposed_add";
import SFDisposedEdit from "./pages/inventory_stock/semi_furnished_goods/disposed/disposed_edit";
import PGInwardAREdit from "./pages/inventory_stock/packed_goods/inward_ar/inward_ar_edit";
import PGUsedEdit from "./pages/inventory_stock/packed_goods/used/used_edit";
import PGRecoveryInfo from "./pages/inventory_stock/packed_goods/recovery/recovery_info";
import PGRecoveryAdd from "./pages/inventory_stock/packed_goods/recovery/recovery_add";
import PGRecoveryEdit from "./pages/inventory_stock/packed_goods/recovery/recovery_edit";
import CurrentVendor from "./pages/vendor/current_vendor";
import NewVendor from "./pages/vendor/new_vendor";
import AddNewVendor from "./pages/vendor/new_vendor/new_vendor_add";
import NewVendorInfo from "./pages/vendor/new_vendor/new_vendor_info";
import CurrentVendorInfo from "./pages/vendor/current_vendor/current_vendor_info";
import AddItems from "./pages/vendor/new_vendor/new_vendor_info/items_add";
import AddQuotation from "./pages/vendor/new_vendor/new_vendor_info/quotation_add";
import CVAddItems from "./pages/vendor/current_vendor/current_vendor_info/items_add";
import CVAddQuotation from "./pages/vendor/current_vendor/current_vendor_info/quotation_add";
import CVAddItemsSupplied from "./pages/vendor/current_vendor/current_vendor_info/items_supplied_add";
import NewContractorMain from "./pages/contractor_management/new_contractor/new_contractor_main";
import NewContractorInfo from "./pages/contractor_management/new_contractor/new_contractor_info";
import AddNewContractor from "./pages/contractor_management/new_contractor/new_contractor_add";
import CurrentContractorMain from "./pages/contractor_management/current_contractor/current_contractor_main";
import CurrentContractorInfo from "./pages/contractor_management/current_contractor/current_contractor_info";
import AddContractorHistory from "./pages/contractor_management/current_contractor/current_contractor_info/contractor_history";
// import EditVendor from "./pages/vendor/new_vendor/new_vendor_edit";
import EditNewVendor from "./pages/vendor/new_vendor/new_vendor_edit";
import EditCurrentVendor from "./pages/vendor/current_vendor/current_vendor_edit";
import EditNewContractor from "./pages/contractor_management/new_contractor/new_contractor_edit";
import EditCurrentContractor from "./pages/contractor_management/current_contractor/current_contractor_edit";
import Customers from "./pages/customers/customers_main";
import CustomersInfo from "./pages/customers/customers_info";
import AddCustomer from "./pages/customers/customers_add";
import EditCustomer from "./pages/customers/customers_edit";
import EnquiryMain from "./pages/crm/enquiry/enquiry_main";
import AddEnquiry from "./pages/crm/enquiry/enquiry_add";
import EditEnquiry from "./pages/crm/enquiry/enquiry_edit";
import EnquiryInfo from "./pages/crm/enquiry/enquiry_info";
import QuotationMain from "./pages/crm/quotation/quotation_main";
import CRMAddQuotation from "./pages/crm/quotation/quotation_add";
import CRMQuotationInfo from "./pages/crm/quotation/quotation_info";
import EditQuotation from "./pages/crm/quotation/quotation_edit";
import QuotationItemInfo from "./pages/crm/quotation/quotation_info/items_info";
import EditQuotationItem from "./pages/crm/quotation/quotation_info/items_edit";
import SalesOrderMain from "./pages/crm/sales_order/sales_order_main";
import CRMAddSalesOrder from "./pages/crm/sales_order/sales_order_add";
import CRMSalesOrderEdit from "./pages/crm/sales_order/sales_order_edit";
import CRMSalesOrderInfo from "./pages/crm/sales_order/sales_order_info";
import ClosedOrderMain from "./pages/crm/closed_order/closed_order_main";
import CRMAddClosedOrder from "./pages/crm/closed_order/closed_order_add";
import CRMClosedOrderInfo from "./pages/crm/closed_order/closed_order_info";
import CRMClosedOrderEdit from "./pages/crm/closed_order/closed_order_edit";
import EnquiryAddItems from "./pages/crm/enquiry/enquiry_info/items_add";
import QuotationAddItems from "./pages/crm/quotation/quotation_info/items_add";
import SalesAddItems from "./pages/crm/sales_order/sales_order_info/items_add";
import ClosedAddItems from "./pages/crm/closed_order/closed_order_info/items_add";
// import Invoice from "./pages/crm/sales_order/invoice";
import SalesInvoice from "./pages/crm/sales_order/invoice";
import SalesOrderAddItem from "./pages/crm/sales_order/sales_order_add_item";
import AddItemFromMaster from "./pages/crm/sales_order/sales_order_info/add_item_from_master";
import EditSalesOrderItem from "./pages/crm/sales_order/sales_order_info/edit_item";
import ClosedAddItemFromMaster from "./pages/crm/closed_order/closed_order_info/add_item_from_master";
import EditClosedOrderItem from "./pages/crm/closed_order/closed_order_info/edit_item";
import CRMManufacturingInvoice from "./pages/crm/sales_order/invoice/manufacturing_add";
import CRMServiceInvoice from "./pages/crm/sales_order/invoice/service_add";
import CRMTradingInvoice from "./pages/crm/sales_order/invoice/trading_add";
import EditEnquiryItem from "./pages/crm/enquiry/enquiry_info/items_edit";
import EnquiryItemInfo from "./pages/crm/enquiry/enquiry_info/items_info";
import InvoiceInfo from "./pages/crm/sales_order/invoice/invoice_info";
import AddInvoiceItems from "./pages/crm/sales_order/invoice/invoice_info/items_add";
import InvoiceItemView from "./pages/crm/sales_order/invoice/invoice_info/items_view";
import InvoiceItemEdit from "./pages/crm/sales_order/invoice/invoice_info/items_edit";
import ManufacturingInvoiceEdit from "./pages/crm/sales_order/invoice/manufacturing_edit";
import ServiceInvoiceEdit from "./pages/crm/sales_order/invoice/service_edit";
import TradingInvoiceEdit from "./pages/crm/sales_order/invoice/trading_edit";
import ClosedInvoice from "./pages/crm/closed_order/invoice";
import PurchaseOrders from "./pages/purchase_orders/po_main";
import AddPurchaseOrders from "./pages/purchase_orders/po_add";
import EditPurchaseOrders from "./pages/purchase_orders/po_edit";
import PurchaseOrdersInfo from "./pages/purchase_orders/po_info";
import bomMain from "./pages/planning/bom/bom_main";
import bomAdd from "./pages/planning/bom/bom_add";
import bomInfo from "./pages/planning/bom/bom_info";
import BomItemInfo from "./pages/planning/bom/bom_info/bom_item_info";
import mrpMain from "./pages/planning/mrp/mrp_main";
import mrpBA from "./pages/planning/mrp/mrp_batchAllocation";
import PurchaseOrderItemInfo from "./pages/purchase_orders/po_info/items_info";
import GRNPage from "./pages/purchase_orders/po_grn";
import mrpInfoPage from "./pages/planning/mrp/mrp_info";
import PPMain from "./pages/planning/production_plan/production_plan_main";
import PPInfo from "./pages/planning/production_plan/production_plan_info";
import PPInfo_Page2 from "./pages/planning/production_plan/production_plan_info2";
import ProdPlanStepsAdd from "./pages/planning/production_plan/production_plan__steps_add";
import StepsInfo from "./pages/planning/production_plan/production_plan_info/steps_info";
import PMMain from "./pages/planning/production_management/pm_main";
import PMInfo from "./pages/planning/production_management/pm_info";
import PMInfo_Page2 from "./pages/planning/production_management/pm_info2";
import PMStepsInfo from "./pages/planning/production_management/pm_info/steps_info";
import BatchAllocationAdd from "./pages/planning/mrp/mrp_batchAllocation_add";
import MRPBatchAllocationView from "./pages/planning/mrp/mrp_batchAllocation_view";

import EditBomItem from "./pages/planning/bom/bom_info/bom_item_info_edit";
import WorkorderAdd from "./pages/planning/workorder/workorder_add";
import WorkorderMain from "./pages/planning/workorder/workorder_main";
import WorkorderEdit from "./pages/planning/workorder/workorder_edit";
import WorkorderView from "./pages/planning/workorder/workorder_view";
import WorkorderInfo from "./pages/planning/workorder/workorder_info";
import WorkorderGRN from "./pages/planning/workorder/workorder_grn";
import WorkorderItemInfo from "./pages/planning/workorder/workorder_info/workorder_service_add";
import WorkorderServiceAdd from "./pages/planning/workorder/workorder_info/workorder_service_add";
import WorkorderServiceEdit from "./pages/planning/workorder/workorder_info/workorder_service_edit";
import GateEntryMain from "./pages/gate_management/gateEntry/gateEntry_main";
import AddGateEntry from "./pages/gate_management/gateEntry/gateEntry_add";
import GateEntryRegistryInfo from "./pages/gate_management/gateEntry/gateEntry_info";
import EditGateEntry from "./pages/gate_management/gateEntry/gateEntry_edit";
import MGPMain from "./pages/gate_management/material_gate_pass/mgp_main";
import AddMGP from "./pages/gate_management/material_gate_pass/mgp_add";
import MaterialGatePassInfo from "./pages/gate_management/material_gate_pass/mgp_info";
import EditMaterialGatePass from "./pages/gate_management/material_gate_pass/mgp_edit";
import VisitorRecordsInfo from "./pages/gate_management/visitor_record/vr_info";
import EditVisitorRecord from "./pages/gate_management/visitor_record/vr_edit";
import AddVisitorRecord from "./pages/gate_management/visitor_record/vr_add";
import VRMain from "./pages/gate_management/visitor_record/vr_main";
import BatchAllocationEdit from "./pages/planning/mrp/mrp_batchAllocation_edit";
import QualityMasterMain from "./pages/quality_management/quality_master/quality_master_main/index";
import AddQualityMaster from "./pages/quality_management/quality_master/quality_master_add";
import EditQualityMaster from "./pages/quality_management/quality_master/quality_master_edit";
import QualityMasterInfo from "./pages/quality_management/quality_master/quality_master_info";
import QualityReportMain from "./pages/quality_management/quality_reports/quality_reports_main";
import QualityReportProduct from "./pages/quality_management/quality_reports/quality_reports_product";
import AddQualityReport from "./pages/quality_management/quality_reports/quality_reports_add";
import QualityReportInfoPage from "./pages/quality_management/quality_reports/quality_reports_info";
import MachineMaintenanceMain from "./pages/inventory_stock/machine_maintenance/machine_maintenance_main";
import AddMachineMaintenance from "./pages/inventory_stock/machine_maintenance/machine_maintenance_add";
import EditMachineMaintenance from "./pages/inventory_stock/machine_maintenance/machine_maintenance_edit";
import MachineMaintenanceInfo from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info";
import AddMaintenanceSchedule from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info/maintenance_schedule_add";
import EditMaintenanceSchedule from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info/maintenance_schedule_edit";
import AddMaintenanceLogs from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info/maintenance_logs_add";
import MaintenanceLogsInfo from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info/maintenance_logs_info";
import EditMaintenanceRecord from "./pages/inventory_stock/machine_maintenance/machine_maintenance_info/maintenance_logs_edit";
import InvoiceMain from "./pages/invoice";
import AddManufacturingInvoice from "./pages/invoice/manufacturing_add";
import InvoiceManufacturingEdit from "./pages/invoice/manufacturing_edit";
import AddTradingInvoice from "./pages/invoice/trading_add";
import InvoiceTradingEdit from "./pages/invoice/trading_edit";
import AddServiceInvoice from "./pages/invoice/service_add";
import InvoiceServiceEdit from "./pages/invoice/service_edit";
import InvoiceInfoMain from "./pages/invoice/invoice_info";

// Installation imports
import InstallationPlan from "./pages/installation/installation_plan";
import InstallationPlanOrderInfo from "./pages/installation/installation_plan/order_info";
import InstallationManagement from "./pages/installation/installation_management";
import InstallationManagementOrderInfo from "./pages/installation/installation_management/order_info";

import EmployeeManagementMain from "./pages/hrms/employee/employee_main";
import AddEmployee from "./pages/hrms/employee/employee_add";
import EditEmployee from "./pages/hrms/employee/employee_edit";
import EmployeeInfo from "./pages/hrms/employee/employee_info";
import PerformanceMain from "./pages/hrms/performance/performance_main";
import AddPerformance from "./pages/hrms/performance/performance_add";
import EditPerformance from "./pages/hrms/performance/performance_edit";
import PerformanceInfo from "./pages/hrms/performance/performance_info";
import AttendanceMain from "./pages/hrms/attendance/attendance_main";
import AddDailyAttendance from "./pages/hrms/attendance/daily_attendance_add";
import AddMonthlyAttendance from "./pages/hrms/attendance/monthly_attendance_add";
import EditDailyAttendance from "./pages/hrms/attendance/daily_attendance_edit";
import EditMonthlyAttendance from "./pages/hrms/attendance/monthly_attendance_edit";
import DailyAttendanceInfo from "./pages/hrms/attendance/daily_attendance_info";
import MonthlyAttendanceInfo from "./pages/hrms/attendance/monthly_attendance_info";
import LeaveTrackingMain from "./pages/hrms/leave/leave_main";
import AddLeave from "./pages/hrms/leave/leave_add";
import EditLeave from "./pages/hrms/leave/leave_edit";
import LeaveInfo from "./pages/hrms/leave/leave_info";
import AddLabourDailyAttendance from "./pages/hrms/attendance/labour_daily_attendance";
import LabourDailyAttendanceInfo from "./pages/hrms/attendance/labour_daily_attendance_info";
import LabourMonthlyAttendanceInfo from "./pages/hrms/attendance/labour_monthly_attendence_info";
import EditLabourDailyAttendance from "./pages/hrms/attendance/labour_monthly_attendance_edit";
import PayrollMain from "./pages/hrms/payroll";
import ManagePayDetails from "./pages/hrms/payroll/manage-pay-details";
import AddAdvanceLedger from "./pages/hrms/payroll/add-advance-ledger";
import AddPayslip from "./pages/hrms/payroll/add-payslip";
import AddPayslipLabour from "./pages/hrms/payroll/add-payslip-labour";
import LeaveApprovalMain from "./pages/hrms/leave_approval/leave_approval_main";
//import AddActivityForm from "./components/forms/activity_add";
import AddActivity from "./pages/planning/activity/activity_add";
import ActivityMain from "./pages/planning/activity/acitvity_main";
import ActivityInfo from "./pages/planning/activity/acitivity_info";
import ActivityEdit from "./pages/planning/activity/activity_edit";
import ServicesMain from "./pages/item_master/services/services_main";
import AddService from "./pages/item_master/services/services_add";
import ServiceInfo from "./pages/item_master/services/services_info";
import BomMasterMain from "./pages/planning/bom_master/bom_master_main";
import BomMasterItems from "./pages/planning/bom_master/bom_master_items";
import BomMasterInfo from "./pages/planning/bom_master/bom_master_info";
export default function App() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  // Loader for protected routes: if not authenticated, redirect to /login
  function protectedRoutesLoader() {
    if (!isAuthenticated) {
      return redirect("/login");
    }
    return null;
  }

  // Loader for public auth pages (e.g., /login, /forgot-password):
  // If authenticated, redirect to home page
  function publicAuthPagesLoader() {
    if (isAuthenticated) {
      return redirect("/");
    }
    return null;
  }

  const router = createBrowserRouter([
    // Public authentication routes
    {
      path: "/login",
      Component: Login,
      loader: publicAuthPagesLoader,
    },
    {
      path: "/login/admin", // Moved admin-login to public routes
      Component: AdminLogin,
      loader: publicAuthPagesLoader, // Apply publicAuthPagesLoader
    },
    {
      path: "/reset-password",
      Component: ResetPassword,
      loader: publicAuthPagesLoader,
    },
    {
      path: "/forgot-password",
      Component: ForgotPassword,
      loader: publicAuthPagesLoader,
    },
    // Protected application routes
    {
      id: "root",
      path: "/",
      Component: Layout,
      loader: protectedRoutesLoader,
      children: [
        {
          index: true,
          Component: Home,
        },
        {
          id: "my_organization_root",
          path: "my-organization",
          children: [
            {
              id: "locations_root",
              path: "locations/",
              children: [
                {
                  id: "locations",
                  path: "",
                  Component: Locations,
                },
                {
                  id: "locations_add",
                  path: "add",
                  Component: LocationAdd,
                },
                {
                  id: "locations_edit",
                  path: "edit/:id",
                  Component: LocationEdit,
                },
                {
                  id: "locations_information",
                  path: "information/:id",
                  Component: LocationInformation,
                },
              ],
            },
          ],
        },
        {
          id: "users_root",
          path: "/users",
          children: [
            { id: "users", path: "", index: true, Component: Users },
            { id: "user_add", path: "add", Component: UsersAdd },
            { id: "user_information", path: "information/:id", Component: UsersInformation },
            { id: "user_edit", path: "edit/:id", Component: UsersEdit },
            {
              id: "roles_root",
              path: "roles/",
              children: [
                { id: "roles", path: "", index: true, Component: Roles },
                { id: "roles_add", path: "add", Component: RolesAdd },
                { id: "roles_edit", path: "edit/:id", Component: RolesEdit },
                { id: "roles_information", path: "information/:id", Component: RolesInformation },
              ],
            },
          ],
        },
        {
          id: "profile",
          path: "/profile",
          Component: Profile,
        },
        {
          id: "settings",
          path: "/settings",
          Component: Settings,
        },
        {
          id: "edit_company_info",
          path: "/settings/edit-company-details",
          Component: EditCompanyInformation,
        },
        {
          id: "item-master",
          path: "/item-master",
          children: [
            {
              id:"services",
              path: "services",
              Component: ServicesMain,
            },
            {
              id:"services-add",
              path: "services/add",
              Component: AddService,
            },
            {
              id:"services-info",
              path: "services/information/:id",
              Component: ServiceInfo,
            },
            {
              id: "im-raw-material",
              path: "raw-material",
              Component: RawMaterial,
            },
            {
              id: "im-raw-material-add",
              path: "raw-material/add",
              Component: AddRawMaterial,
            },
            {
              id: "im-raw-material-info",
              path: "raw-material/information/:id",
              Component: RawMaterialInfo,
            },
            {
              id: "im-raw-material-edit",
              path: "raw-material/edit/:id",
              Component: RawMaterialEdit,
            },
            {
              id: "im-packing-material",
              path: "packing-material",
              Component: PackingMaterial,
            },
            {
              id: "im-packing-material-info",
              path: "packing-material/information/:id",
              Component: PackingMaterialInfo,
            },
            {
              id: "im-packing-material-add",
              path: "packing-material/add",
              Component: AddPackingMaterial,
            },
            {
              id: "im-packing-material-edit",
              path: "packing-material/edit/:id",
              Component: PackingMaterialEdit,
            },
            {
              id: "im-finished-goods",
              path: "finished-goods",
              Component: FinishedGoods,
            },
            {
              id: "im-finished-goods-info",
              path: "finished-goods/information/:id",
              Component: FinishedGoodInfo,
            },
            {
              id: "finished_goods_information_product_formulation",
              path: "finished-goods/information/:id/product-formulation",
              Component: IM_ProductFormulation,
            },
            {
              id: "im-finished-goods-add",
              path: "finished-goods/add",
              Component: AddFinishedGoods,
            },
            {
              id: "im-finished-goods-edit",
              path: "finished-goods/edit/:id",
              Component: FinishedGoodsEdit,
            },
            {
              id: "im-packed-goods",
              path: "packed-goods",
              Component: PackedGoods,
            },
            {
              id: "im-packed-goods-info",
              path: "packed-goods/information/:id",
              Component: PackedGoodInfo,
            },
            {
              id: "packed_goods_information_product_formulation",
              path: "packed-goods/information/:id/product-formulation",
              Component: IM_ProductFormulation,
            },
            {
              id: "im-packed-goods-add",
              path: "packed-goods/add",
              Component: AddPackedGoods,
            },
            {
              id: "im-packed-goods-edit",
              path: "packed-goods/edit/:id",
              Component: PackedGoodsEdit,
            },
            {
              id: "im-standard-goods",
              path: "standard-goods",
              Component: StandardGoods,
            },
            {
              id: "im-standard-goods-info",
              path: "standard-goods/information/:id",
              Component: StandardGoodsInfo,
            },
            {
              id: "standard_goods_information_product_formulation",
              path: "standard-goods/information/:id/product-formulation",
              Component: IM_ProductFormulation,
            },
            {
              id: "im-standard-goods-add",
              path: "standard-goods/add",
              Component: AddStandardGoods,
            },
            {
              id: "im-standard-goods-edit",
              path: "standard-goods/edit/:id",
              Component: StandardGoodsEdit,
            },
            {
              id: "im-internal-consumables",
              path: "internal-consumables",
              Component: InternalConsumables,
            },
            {
              id: "im-internal-consumables-info",
              path: "internal-consumables/information/:id",
              Component: InternalConsumablesInfo,
            },
            {
              id: "im-internal-consumables-add",
              path: "internal-consumables/add",
              Component: AddInternalConsumables,
            },
            {
              id: "im-internal-consumables-edit",
              path: "internal-consumables/edit/:id",
              Component: InternalConsumablesEdit,
            },
            {
              id: "im-sub-assembly-goods",
              path: "sub-assembly-goods",
              Component: SubAssemblyGoods,
            },
            {
              id: "im-sub-assembly-goods-info",
              path: "sub-assembly-goods/information/:id",
              Component: SubAssemblyGoodsInfo,
            },
            {
              id: "sub-assembly_goods_information_product_formulation",
              path: "sub-assembly-goods/information/:id/product-formulation",
              Component: IM_ProductFormulation,
            },
            {
              id: "im-sub-assembly-goods-add",
              path: "sub-assembly-goods/add",
              Component: AddSubAssemblyGoods,
            },
            {
              id: "im-sub-assembly-goods-edit",
              path: "sub-assembly-goods/edit/:id",
              Component: SubAssemblyGoodsEdit,
            },
            {
              id: "im-semi-furnished-goods",
              path: "semi-furnished-goods",
              Component: SemiFurnishedGoods,
            },
            {
              id: "im-semi-furnished-goods-info",
              path: "semi-furnished-goods/information/:id",
              Component: SemiFurnishedGoodsInfo,
            },
            {
              id: "semi-furnished_goods_information_product_formulation",
              path: "semi-furnished-goods/information/:id/product-formulation",
              Component: IM_ProductFormulation,
            },
            {
              id: "im-semi-furnished-goods-add",
              path: "semi-furnished-goods/add",
              Component: AddSemiFurnishedGoods,
            },
            {
              id: "im-semi-furnished-goods-edit",
              path: "semi-furnished-goods/edit/:id",
              Component: SemiFurnishedGoodsEdit,
            },
          ],
        },
        {
          id: "inventory-stock",
          path: "/inventory-stock",
          children: [
            {
              id: "is-raw-material",
              path: "raw-material",
              Component: RawMaterialMain,
            },
            {
              id: "is-raw-material-closing-stock-info",
              path: "raw-material/closing-stock/information/:id",
              Component: RMClosingStockInfo,
            },

            {
              id: "is-raw-material-inward-ar-info",
              path: "raw-material/inward-ar/information/:id",
              Component: RMInwardARInfo,
            },
            {
              id: "is-raw-material-inward-ar-add",
              path: "raw-material/inward-ar/add",
              Component: InwardARAdd,
            },
            {
              id: "is-raw-material-inward-ar-edit",
              path: "raw-material/inward-ar/edit/:id",
              Component: InwardAREdit,
            },
            {
              id: "is-raw-material-used-info",
              path: "raw-material/used/information/:id",
              Component: RMUsedInfo,
            },
            {
              id: "is-raw-material-used-add",
              path: "raw-material/used/add",
              Component: RMUsedAdd,
            },
            {
              id: "is-raw-material-used-edit",
              path: "raw-material/used/edit/:id",
              Component: RMUsedEdit,
            },
            {
              id: "is-raw-material-disposed-info",
              path: "raw-material/disposed/information/:id",
              Component: RMDisposedInfo,
            },
            {
              id: "is-raw-material-disposed-add",
              path: "raw-material/disposed/add",
              Component: RMDisposedAdd,
            },
            {
              id: "is-raw-material-disposed-edit",
              path: "raw-material/disposed/edit/:id",
              Component: RMDisposedEdit,
            },

            {
              id: "is-packing-material",
              path: "packing-material",
              Component: PackingMaterialMain,
            },
            {
              id: "is-packing-material-closing-stock-info",
              path: "packing-material/closing-stock/information/:id",
              Component: PMClosingStockInfo,
            },
            {
              id: "is-packing-material-inward-ar-info",
              path: "packing-material/inward-ar/information/:id",
              Component: PMInwardARInfo,
            },
            {
              id: "is-packing-material-inward-ar-add",
              path: "packing-material/inward-ar/add",
              Component: PMInwardARAdd,
            },
            {
              id: "is-packing-material-inward-ar-edit",
              path: "packing-material/inward-ar/edit/:id",
              Component: PMInwardAREdit,
            },
            {
              id: "is-packing-material-used-info",
              path: "packing-material/used/information/:id",
              Component: PMUsedInfo,
            },
            {
              id: "is-packing-material-used-add",
              path: "packing-material/used/add",
              Component: PMUsedAdd,
            },
            {
              id: "is-packing-material-used-edit",
              path: "packing-material/used/edit/:id",
              Component: PMUsedEdit,
            },
            {
              id: "is-packing-material-disposed-info",
              path: "packing-material/disposed/information/:id",
              Component: PMDisposedInfo,
            },
            {
              id: "is-packing-material-disposed-add",
              path: "packing-material/disposed/add",
              Component: PMDisposedAdd,
            },
            {
              id: "is-packing-material-disposed-edit",
              path: "packing-material/disposed/edit/:id",
              Component: PMDisposedEdit,
            },

            {
              id: "is-finished-goods",
              path: "finished-goods",
              Component: FinishedGoodsMain,
            },
            {
              id: "is-finished-goods-closing-stock-info",
              path: "finished-goods/closing-stock/information/:id",
              Component: FGClosingStockInfo,
            },
            {
              id: "is-finished-goods-closing-stock-add",
              path: "finished-goods/closing-stock/add",
              Component: FGClosingStockAdd,
            },
            {
              id: "is-finished-goods-inward-ar-info",
              path: "finished-goods/inward-ar/information/:id",
              Component: FGInwardARInfo,
            },
            {
              id: "is-finished-goods-inward-ar-add",
              path: "finished-goods/inward-ar/add",
              Component: FGInwardARAdd,
            },
            {
              id: "is-finished-goods-inward-ar-edit",
              path: "finished-goods/inward-ar/edit/:id",
              Component: FGInwardAREdit,
            },
            {
              id: "is-finished-goods-used-info",
              path: "finished-goods/used/information/:id",
              Component: FGUsedInfo,
            },
            {
              id: "is-finished-goods-used-add",
              path: "finished-goods/used/add",
              Component: FGUsedAdd,
            },
            {
              id: "is-finished-goods-used-edit",
              path: "finished-goods/used/edit/:id",
              Component: FGUsedEdit,
            },
            {
              id: "is-finished-goods-disposed-info",
              path: "finished-goods/disposed/information/:id",
              Component: FGDisposedInfo,
            },
            {
              id: "is-finished-goods-disposed-add",
              path: "finished-goods/disposed/add",
              Component: FGDisposedAdd,
            },
            {
              id: "is-finished-goods-disposed-edit",
              path: "finished-goods/disposed/edit/:id",
              Component: FGDisposedEdit,
            },
            {
              id: "is-packed-goods",
              path: "packed-goods",
              Component: PackedGoodsMain,
            },
            {
              id: "is-packed-goods-closing-stock-info",
              path: "packed-goods/closing-stock/information/:id",
              Component: PGClosingStockInfo,
            },
            {
              id: "is-packed-goods-closing-stock-add",
              path: "packed-goods/closing-stock/add",
              Component: PGClosingStockAdd,
            },
            {
              id: "is-packed-goods-inward-ar-info",
              path: "packed-goods/inward-ar/information/:id",
              Component: PGInwardARInfo,
            },
            {
              id: "is-packed-goods-inward-ar-add",
              path: "packed-goods/inward-ar/add",
              Component: PGInwardARAdd,
            },
            {
              id: "is-packed-goods-inward-ar-edit",
              path: "packed-goods/inward-ar/edit/:id",
              Component: PGInwardAREdit,
            },
            {
              id: "is-packed-goods-used-info",
              path: "packed-goods/used/information/:id",
              Component: PGUsedInfo,
            },
            {
              id: "is-packed-goods-used-add",
              path: "packed-goods/used/add",
              Component: PGUsedAdd,
            },
            {
              id: "is-packed-goods-used-edit",
              path: "packed-goods/used/edit/:id",
              Component: PGUsedEdit,
            },
            {
              id: "is-packed-goods-recovery-info",
              path: "packed-goods/recovery/information/:id",
              Component: PGRecoveryInfo,
            },
            {
              id: "is-packed-goods-recovery-add",
              path: "packed-goods/recovery/add",
              Component: PGRecoveryAdd,
            },
            {
              id: "is-packed-goods-recovery-edit",
              path: "packed-goods/recovery/edit/:id",
              Component: PGRecoveryEdit,
            },
            {
              id: "is-packed-goods-disposed-info",
              path: "packed-goods/disposed/information/:id",
              Component: PGDisposedInfo,
            },
            {
              id: "is-packed-goods-disposed-add",
              path: "packed-goods/disposed/add",
              Component: PGDisposedAdd,
            },
            {
              id: "is-packed-goods-disposed-edit",
              path: "packed-goods/disposed/edit/:id",
              Component: PGDisposedEdit,
            },
            {
              id: "is-standard-goods",
              path: "standard-goods",
              Component: StandardGoodsMain,
            },
            {
              id: "is-standard-goods-closing-stock-info",
              path: "standard-goods/closing-stock/information/:id",
              Component: SGClosingStockInfo,
            },
            {
              id: "is-standard-goods-closing-stock-add",
              path: "standard-goods/closing-stock/add",
              Component: SGClosingStockAdd,
            },
            {
              id: "is-standard-goods-inward-ar-info",
              path: "standard-goods/inward-ar/information/:id",
              Component: SGInwardARInfo,
            },
            {
              id: "is-standard-goods-inward-ar-add",
              path: "standard-goods/inward-ar/add",
              Component: SGInwardARAdd,
            },
            {
              id: "is-standard-goods-inward-ar-edit",
              path: "standard-goods/inward-ar/edit/:id",
              Component: SGInwardAREdit,
            },
            {
              id: "is-standard-goods-used-info",
              path: "standard-goods/used/information/:id",
              Component: SGUsedInfo,
            },
            {
              id: "is-standard-goods-used-add",
              path: "standard-goods/used/add",
              Component: SGUsedAdd,
            },
            {
              id: "is-standard-goods-used-edit",
              path: "standard-goods/used/edit/:id",
              Component: SGUsedEdit,
            },
            {
              id: "is-standard-goods-disposed-info",
              path: "standard-goods/disposed/information/:id",
              Component: SGDisposedInfo,
            },
            {
              id: "is-standard-goods-disposed-add",
              path: "standard-goods/disposed/add",
              Component: SGDisposedAdd,
            },
            {
              id: "is-standard-goods-disposed-edit",
              path: "standard-goods/disposed/edit/:id",
              Component: SGDisposedEdit,
            },
            {
              id: "is-internal-consumables",
              path: "internal-consumables",
              Component: InternalConsumablesMain,
            },
            {
              id: "is-internal-consumables-closing-stock-info",
              path: "internal-consumables/closing-stock/information/:id",
              Component: ICClosingStockInfo,
            },
            {
              id: "is-internal-consumables-closing-stock-add",
              path: "internal-consumables/closing-stock/add",
              Component: SGClosingStockAdd,
            },
            {
              id: "is-internal-consumables-inward-ar-info",
              path: "internal-consumables/inward-ar/information/:id",
              Component: ICInwardARInfo,
            },
            {
              id: "is-internal-consumables-inward-ar-add",
              path: "internal-consumables/inward-ar/add",
              Component: ICInwardARAdd,
            },
            {
              id: "is-internal-consumables-inward-ar-edit",
              path: "internal-consumables/inward-ar/edit/:id",
              Component: ICInwardAREdit,
            },
            {
              id: "is-internal-consumables-used-info",
              path: "internal-consumables/used/information/:id",
              Component: ICUsedInfo,
            },
            {
              id: "is-internal-consumables-used-add",
              path: "internal-consumables/used/add",
              Component: ICUsedAdd,
            },
            {
              id: "is-internal-consumables-used-edit",
              path: "internal-consumables/used/edit/:id",
              Component: ICUsedEdit,
            },
            {
              id: "is-internal-consumables-disposed-info",
              path: "internal-consumables/disposed/information/:id",
              Component: ICDisposedInfo,
            },
            {
              id: "is-internal-consumables-disposed-add",
              path: "internal-consumables/disposed/add",
              Component: ICDisposedAdd,
            },
            {
              id: "is-internal-consumables-disposed-edit",
              path: "internal-consumables/disposed/edit/:id",
              Component: ICDisposedEdit,
            },
            {
              id: "is-sub-assembly-goods",
              path: "sub-assembly-goods",
              Component: SubAssemblyGoodsMain,
            },
            {
              id: "is-sub-assembly-goods-closing-stock-info",
              path: "sub-assembly-goods/closing-stock/information/:id",
              Component: SAClosingStockInfo,
            },
            {
              id: "is-sub-assembly-goods-closing-stock-add",
              path: "sub-assembly-goods/closing-stock/add",
              Component: SGClosingStockAdd,
            },
            {
              id: "is-sub-assembly-goods-inward-ar-info",
              path: "sub-assembly-goods/inward-ar/information/:id",
              Component: SAInwardARInfo,
            },

            {
              id: "is-sub-assembly-goods-inward-ar-add",
              path: "sub-assembly-goods/inward-ar/add",
              Component: SAInwardARAdd,
            },
            {
              id: "is-sub-assembly-goods-inward-ar-edit",
              path: "sub-assembly-goods/inward-ar/edit/:id",
              Component: SAInwardAREdit,
            },
            {
              id: "is-sub-assembly-goods-used-info",
              path: "sub-assembly-goods/used/information/:id",
              Component: SAUsedInfo,
            },
            {
              id: "is-sub-assembly-goods-used-add",
              path: "sub-assembly-goods/used/add",
              Component: SAUsedAdd,
            },
            {
              id: "is-sub-assembly-goods-used-edit",
              path: "sub-assembly-goods/used/edit/:id",
              Component: SAUsedEdit,
            },
            {
              id: "is-sub-assembly-goods-disposed-info",
              path: "sub-assembly-goods/disposed/information/:id",
              Component: SADisposedInfo,
            },
            {
              id: "is-sub-assembly-goods-disposed-add",
              path: "sub-assembly-goods/disposed/add",
              Component: SADisposedAdd,
            },
            {
              id: "is-sub-assembly-goods-disposed-edit",
              path: "sub-assembly-goods/disposed/edit/:id",
              Component: SADisposedEdit,
            },
            {
              id: "is-semi-furnished-goods",
              path: "semi-furnished-goods",
              Component: SemiFurnishedGoodsMain,
            },
            {
              id: "is-semi-furnished-goods-closing-stock-info",
              path: "semi-furnished-goods/closing-stock/information/:id",
              Component: SFClosingStockInfo,
            },
            {
              id: "is-semi-furnished-goods-closing-stock-add",
              path: "semi-furnished-goods/closing-stock/add",
              Component: SGClosingStockAdd,
            },
            {
              id: "is-semi-furnished-goods-inward-ar-info",
              path: "semi-furnished-goods/inward-ar/information/:id",
              Component: SFInwardARInfo,
            },
            {
              id: "is-semi-furnished-goods-inward-ar-add",
              path: "semi-furnished-goods/inward-ar/add",
              Component: SFInwardARAdd,
            },
            {
              id: "is-semi-furnished-goods-inward-ar-edit",
              path: "semi-furnished-goods/inward-ar/edit/:id",
              Component: SFInwardAREdit,
            },
            {
              id: "is-semi-furnished-goods-used-info",
              path: "semi-furnished-goods/used/information/:id",
              Component: SFUsedInfo,
            },
            {
              id: "is-semi-furnished-goods-used-add",
              path: "semi-furnished-goods/used/add",
              Component: SFUsedAdd,
            },
            {
              id: "is-semi-furnished-goods-used-edit",
              path: "semi-furnished-goods/used/edit/:id",
              Component: SFUsedEdit,
            },
            {
              id: "is-semi-furnished-goods-disposed-info",
              path: "semi-furnished-goods/disposed/information/:id",
              Component: SFDisposedInfo,
            },
            {
              id: "is-semi-furnished-goods-disposed-add",
              path: "semi-furnished-goods/disposed/add",
              Component: SFDisposedAdd,
            },
            {
              id: "is-semi-furnished-goods-disposed-edit",
              path: "semi-furnished-goods/disposed/edit/:id",
              Component: SFDisposedEdit,
            },
            // {
            //   id: "is-machine-maintenance",
            //   path: "machine-maintenance",
            //   Component: MachineMaintenanceMain,
            // },
            // {
            //   id: "is-machine-maintenance-add",
            //   path: "machine-maintenance/add",
            //   Component: AddMachineMaintenance,
            // },
            // {
            //   id: "is-machine-maintenance-edit",
            //   path: "machine-maintenance/edit/:id",
            //   Component: EditMachineMaintenance,
            // },
            // {
            //   id: "is-machine-maintenance-info",
            //   path: "machine-maintenance/information/:id",
            //   Component: MachineMaintenanceInfo,
            // },
            // {
            //   id: "is-maintenance-schedule-add",
            //   path: "machine-maintenance/information/:id/maintenance-schedule/add",
            //   Component: AddMaintenanceSchedule,
            // },
            // {
            //   id: "is-maintenance-schedule-edit",
            //   path: "machine-maintenance/information/:id/maintenance-schedule/edit/:scheduleId",
            //   Component: EditMaintenanceSchedule,
            // },
            // {
            //   id: "is-maintenance-logs-add",
            //   path: "machine-maintenance/information/:id/maintenance-logs/add",
            //   Component: AddMaintenanceLogs,
            // },
            // {
            //   id: "is-maintenance-logs-edit",
            //   path: "machine-maintenance/information/:id/maintenance-logs/edit/:logId",
            //   Component: EditMaintenanceRecord,
            // },
            // {
            //   id: "is-maintenance-logs-info",
            //   path: "machine-maintenance/information/:id/maintenance-logs/information/:logId",
            //   Component: MaintenanceLogsInfo,
            // },
          ],
        },
        {
          id: "vendor",
          path: "/vendor",
          children: [
            {
              id: "current-vendor",
              path: "current-vendor",
              Component: CurrentVendor,
            },
            {
              id: "current-vendor-edit",
              path: "current-vendor/edit/:id",
              Component: EditCurrentVendor,
            },
            {
              id: "current-vendor-info",
              path: "current-vendor/information/:id",
              Component: CurrentVendorInfo,
            },
            {
              id: "current-vendor-items-add",
              path: "current-vendor/information/:id/add-items",
              Component: CVAddItems,
            },
            {
              id: "current-vendor-quotation-add",
              path: "current-vendor/information/:id/add-quotation",
              Component: CVAddQuotation,
            },
            {
              id: "current-vendor-items-supplied-add",
              path: "current-vendor/information/:id/add-items-supplied",
              Component: CVAddItemsSupplied,
            },
            {
              id: "new-vendor",
              path: "new-vendor",
              Component: NewVendor,
            },
            {
              id: "new-vendor-add",
              path: "new-vendor/add",
              Component: AddNewVendor,
            },
            {
              id: "new-vendor-edit",
              path: "new-vendor/edit/:id",
              Component: EditNewVendor,
            },
            {
              id: "new-vendor-items-add",
              path: "new-vendor/information/:id/add-items",
              Component: AddItems,
            },
            {
              id: "new-vendor-quotation-add",
              path: "new-vendor/information/:id/add-quotation",
              Component: AddQuotation,
            },
            {
              id: "new-vendor-info",
              path: "new-vendor/information/:id",
              Component: NewVendorInfo,
            },
          ],
        },
        {
          id: "contractor-management",
          path: "/contractor-management",
          children: [
            {
              id: "new-contractor",
              path: "new-contractor",
              Component: NewContractorMain,
            },
            {
              id: "new-contractor-info",
              path: "new-contractor/information/:id",
              Component: NewContractorInfo,
            },
            {
              id: "new-contractor-add",
              path: "new-contractor/add",
              Component: AddNewContractor,
            },
            {
              id: "new-contractor-edit",
              path: "new-contractor/edit/:id",
              Component: EditNewContractor,
            },
            {
              id: "current-contractor",
              path: "current-contractor",
              Component: CurrentContractorMain,
            },
            {
              id: "current-contractor-edit",
              path: "current-contractor/edit/:id",
              Component: EditCurrentContractor,
            },
            {
              id: "current-contractor-info",
              path: "current-contractor/information/:id",
              Component: CurrentContractorInfo,
            },
            {
              id: "current-contractor-info-add-contractor-history",
              path: "current-contractor/information/:id/add-contractor-history",
              Component: AddContractorHistory,
            },
          ],
        },
         {
          id: "machine-maintenance",
          path: "/machine-maintenance",
          children: [
            {
              id: "is-machine-maintenance",
              path: "",
              Component: MachineMaintenanceMain,
            },
            {
              id: "is-machine-maintenance-add",
              path: "add",
              Component: AddMachineMaintenance,
            },
            {
              id: "is-machine-maintenance-edit",
              path: "edit/:id",
              Component: EditMachineMaintenance,
            },
            {
              id: "is-machine-maintenance-info",
              path: "information/:id",
              Component: MachineMaintenanceInfo,
            },
            {
              id: "is-maintenance-schedule-add",
              path: "information/:id/maintenance-schedule/add",
              Component: AddMaintenanceSchedule,
            },
            {
              id: "is-maintenance-schedule-edit",
              path: "information/:id/maintenance-schedule/edit/:scheduleId",
              Component: EditMaintenanceSchedule,
            },
            {
              id: "is-maintenance-logs-add",
              path: "information/:id/maintenance-logs/add",
              Component: AddMaintenanceLogs,
            },
            {
              id: "is-maintenance-logs-edit",
              path: "information/:id/maintenance-logs/edit/:logId",
              Component: EditMaintenanceRecord,
            },
            {
              id: "is-maintenance-logs-info",
              path: "information/:id/maintenance-logs/information/:logId",
              Component: MaintenanceLogsInfo,
            },
          ],
        },
        {
          id: "customers",
          path: "/customers",
          children: [
            {
              id: "customers-main",
              path: "",
              Component: Customers,
            },
            {
              id: "customers-information",
              path: "information/:id",
              Component: CustomersInfo,
            },
            {
              id: "customers-add",
              path: "add",
              Component: AddCustomer,
            },
            {
              id: "customers-edit",
              path: "edit/:id",
              Component: EditCustomer,
            },
          ],
        },
        {
          id: "crm",
          path: "/crm",
          children: [
            {
              id: "enquiry",
              path: "enquiry",
              Component: EnquiryMain,
            },
            {
              id: "enquiry-add",
              path: "enquiry/add",
              Component: AddEnquiry,
            },
            {
              id: "enquiry-edit",
              path: "enquiry/edit/:id",
              Component: EditEnquiry,
            },
            {
              id: "enquiry-information",
              path: "enquiry/information/:id",
              Component: EnquiryInfo,
            },
            {
              id: "enquiry-info-add",
              path: "enquiry/information/:id/add",
              Component: EnquiryAddItems,
            },
            {
              id: "enquiry-item-info",
              path: "enquiry/information/:id/item/:itemId",
              Component: EnquiryItemInfo,
            },
            {
              id: "enquiry-item-edit",
              path: "enquiry/information/:id/item/:itemId/edit",
              Component: EditEnquiryItem,
            },
            {
              id: "quotation",
              path: "quotation",
              Component: QuotationMain,
            },
            {
              id: "quotation-add",
              path: "quotation/add",
              Component: CRMAddQuotation,
            },
            {
              id: "quotation-info",
              path: "quotation/information/:id",
              Component: CRMQuotationInfo,
            },
            {
              id: "quotation-info-add",
              path: "quotation/information/:id/add",
              Component: QuotationAddItems,
            },
            {
              id: "quotation-edit",
              path: "quotation/edit/:id",
              Component: EditQuotation,
            },
            {
              id: "quotation-item-info",
              path: "quotation/information/:id/item/:itemId",
              Component: QuotationItemInfo,
            },
            {
              id: "quotation-item-edit",
              path: "quotation/information/:id/item/:itemId/edit",
              Component: EditQuotationItem,
            },
            {
              id: "sales-order",
              path: "sales-order",
              Component: SalesOrderMain,
            },
            {
              id: "sales-order-edit",
              path: "sales-order/edit/:id",
              Component: CRMSalesOrderEdit,
            },
            {
              id: "sales-order-add",
              path: "sales-order/add",
              Component: CRMAddSalesOrder,
            },
            {
              id: "sales-order-info",
              path: "sales-order/information/:id",
              Component: CRMSalesOrderInfo,
            },
            {
              id: "sales-order-add-item",
              path: "sales-order/:id/add-item",
              Component: SalesOrderAddItem,
            },
            {
              id: "sales-order-info-add",
              path: "sales-order/information/:id/add",
              Component: SalesAddItems,
            },
            {
              id: "sales-order-add-item-from-master",
              path: "sales-order/information/:id/add-item-from-master/:itemType",
              Component: AddItemFromMaster,
            },
            {
              id: "sales-order-edit-item",
              path: "sales-order/information/:id/edit-item/:itemId",
              Component: EditSalesOrderItem,
            },
            {
              id: "sales-order-invoice",
              path: "sales-order/information/:id/invoice",
              Component: SalesInvoice,
            },
            {
              id: "sales-order-invoice-info",
              path: "invoice/information/:id",
              Component: InvoiceInfo,
            },
            {
              id: "sales-order-invoice-items-add",
              path: "invoice/information/:id/add-items",
              Component: AddInvoiceItems,
            },
            {
              id: "sales-order-invoice-manufacturing-add",
              path: "sales-order/information/:id/invoice/manufacturing/add",
              Component: CRMManufacturingInvoice,
            },
            {
              id: "sales-order-invoice-service-add",
              path: "sales-order/information/:id/invoice/service/add",
              Component: CRMServiceInvoice,
            },
            {
              id: "sales-order-invoice-trading-add",
              path: "sales-order/information/:id/invoice/trading/add",
              Component: CRMTradingInvoice,
            },
            {
              id: "standalone-invoice-list",
              path: "sales-order/invoice",
              Component: SalesInvoice,
            },
            {
              id: "standalone-invoice-info",
              path: "sales-order/invoice/invoice-info/:id",
              Component: InvoiceInfo,
            },
            {
              id: "standalone-invoice-manufacturing-add",
              path: "sales-order/invoice/manufacturing/add",
              Component: CRMManufacturingInvoice,
            },
            {
              id: "standalone-invoice-service-add",
              path: "sales-order/invoice/service/add",
              Component: CRMServiceInvoice,
            },
            {
              id: "standalone-invoice-trading-add",
              path: "sales-order/invoice/trading/add",
              Component: CRMTradingInvoice,
            },
            {
              id: "standalone-invoice-items-add",
              path: "sales-order/invoice/invoice-info/:id/add-items",
              Component: AddInvoiceItems,
            },
            {
              id: "standalone-invoice-item-view",
              path: "sales-order/invoice/invoice-info/items-view/:id",
              Component: InvoiceItemView,
            },
            {
              id: "standalone-invoice-item-edit",
              path: "sales-order/invoice/invoice-info/items-edit/:id",
              Component: InvoiceItemEdit,
            },
            {
              id: "standalone-invoice-manufacturing-edit",
              path: "sales-order/invoice/manufacturing/edit/:id",
              Component: ManufacturingInvoiceEdit,
            },
            {
              id: "standalone-invoice-service-edit",
              path: "sales-order/invoice/service/edit/:id",
              Component: ServiceInvoiceEdit,
            },
            {
              id: "standalone-invoice-trading-edit",
              path: "sales-order/invoice/trading/edit/:id",
              Component: TradingInvoiceEdit,
            },
            {
              id: "closed-order",
              path: "closed-order",
              Component: ClosedOrderMain,
            },
            {
              id: "closed-order-add",
              path: "closed-order/add",
              Component: CRMAddClosedOrder,
            },
            {
              id: "closed-order-edit",
              path: "closed-order/edit/:id",
              Component: CRMClosedOrderEdit,
            },
            {
              id: "closed-order-info",
              path: "closed-order/information/:id",
              Component: CRMClosedOrderInfo,
            },
            {
              id: "closed-order-info-add",
              path: "closed-order/information/:id/add",
              Component: ClosedAddItems,
            },
            {
              id: "closed-order-add-item-from-master",
              path: "closed-order/information/:id/add-item-from-master/:itemType",
              Component: ClosedAddItemFromMaster,
            },
            {
              id: "closed-order-edit-item",
              path: "closed-order/information/:id/edit-item/:itemId",
              Component: EditClosedOrderItem,
            },
            {
              id: "closed-order-invoice",
              path: "closed-order/information/:id/invoice",
              Component: ClosedInvoice,
            },
          ],
        },
        {
          id: "purchase-order",
          path: "/purchase-order",
          children: [
            {
              id: "po-main",
              path: "",
              Component: PurchaseOrders,
            },
            {
              id: "po-add",
              path: "add",
              Component: AddPurchaseOrders,
            },
            {
              id: "po-edit",
              path: "edit/:id",
              Component: EditPurchaseOrders,
            },
            {
              id: "po-info",
              path: "information/:id",
              Component: PurchaseOrdersInfo,
            },
            {
              id: "po-item-info",
              path: ":poId/item/:itemId",
              Component: PurchaseOrderItemInfo,
            },
            {
              id: "po-item-grn",
              path: ":poId/grn",
              Component: GRNPage,
            },
          ],
        },
        {
          id: "planning",
          path: "/planning",
          children: [
            {
              id: "bom",
              path: "bom",
              Component: bomMain,
            },
            {
              id: "bom-add",
              path: "bom/add",
              Component: bomAdd,
            },
            {
              id: "bom-information",
              path: "bom/information/:id",
              Component: bomInfo,
            },
            {
              id: "bom-item-info",
              path: "bom/info/:bomId/product/:productId",
              Component: BomItemInfo,
            },
            {
              id: "bom-item-edit",
              path: "bom/info/:bomId/product/:productId/edit",
              Component: EditBomItem,
            },
            {
              id: "bom-master",
              path: "bom-master",
              Component: BomMasterMain,
            },
            {
              id: "bom-master-item",
              path: "bom-master/items",
              Component: BomMasterItems,
            },
            {
              id: "bom-master-info",
              path: "bom-master/items/information/:id",
              Component: BomMasterInfo,
            },
            {
              id: "mrp",
              path: "mrp",
              Component: mrpMain,
            },
            {
              id: "mrp-info",
              path: "mrp/information/:id",
              Component: mrpInfoPage,
            },
            {
              id: "mrp-batch-allocation",
              path: "mrp/information/:id/batch-allocation/:ba_id",
              Component: mrpBA,
            },
            {
              id: "mrp-batch-allocation-add",
              path: "mrp/information/:id/batch-allocation/:ba_id/add",
              Component: BatchAllocationAdd,
            },
            {
              id: "mrp-batch-allocation-edit",
              path: "mrp/information/:id/batch-allocation/:ba_id/edit/:component_id",
              Component: BatchAllocationEdit,
            },
            {
              id: "mrp-batch-allocation-view",
              path: "mrp/information/:id/batch-allocation/:ba_id/view/:component_id",
              Component: MRPBatchAllocationView,
            },
            {
              id: "activity-main",
              path: "activity",
              Component: ActivityMain,
            },
            {
              id: "activity-add",
              path: "activity/add",
              Component: AddActivity,
            },
            {
              id: "activity-edit",
              path: "activity/edit/:id",
              Component: ActivityEdit,
            },
            {
              id: "activity-info",
              path: "activity/information/:id",
              Component: ActivityInfo,
            },
            {
              id: "production-plan",
              path: "production-plan",
              Component: PPMain,
            },
            {
              id: "production-plan-info",
              path: "production-plan/information/:id",
              Component: PPInfo,
            },
            {
              id: "production-plan-info-page-2",
              path: "production-plan/information/:id/information/:id",
              Component: PPInfo_Page2,
            },
            {
              id: "production_plan_information_steps",
              path: "production-plan/information/:id/information/:id/steps/add",
              Component: ProdPlanStepsAdd,
            },
            {
              id: "production-plan-steps-info",
              path: "production-plan/information/:id/information/:id/steps/information/:step_id",
              Component: StepsInfo,
            },
            {
              id: "production-management",
              path: "production-management",
              Component: PMMain,
            },
            {
              id: "production-management-info",
              path: "production-management/information/:id",
              Component: PMInfo,
            },
            {
              id: "production-management-info-page-2",
              path: "production-management/information/:id/information/:id",
              Component: PMInfo_Page2,
            },
            {
              id: "production-management-info-add",
              path: "production-management/information/:id/information/:id/add",
              Component: PMInfo_Page2,
            },
            {
              id: "production-management-steps-info",
              path: "production-management/information/:id/information/:id/steps/information/:step_id",
              Component: PMStepsInfo,
            },
            {
              id: "workorder",
              path: "workorder",
              Component: WorkorderMain,
            },
            {
              id: "workorder-add",
              path: "workorder/add",
              Component: WorkorderAdd,
            },
            {
              id: "workorder-edit",
              path: "workorder/edit/:id",
              Component: WorkorderEdit,
            },
            {
              id: "workorder-view",
              path: "workorder/:id",
              Component: WorkorderView,
            },
            {
              id: "workorder-info",
              path: "workorder/information/:id",
              Component: WorkorderInfo,
            },
            {
              id: "workorder-service-add",
              path: "workorder/service/add/:woNumber",
              Component: WorkorderServiceAdd,
            },
            {
              id: "workorder-service-edit",
              path: "workorder/service/edit/:id",
              Component: WorkorderServiceEdit,
            },
            {
              id: "workorder-grn",
              path: "workorder/grn/:woId",
              Component: WorkorderGRN,
            },
            {
              id: "workorder-item-info",
              path: "workorder/information/:woId/item/:itemId",
              Component: WorkorderItemInfo,
            },
          ],
        },
        {
          id: "gate-management",
          path: "/gate-management",
          children: [
            {
              id: "gate-entry",
              path: "gate-entry",
              Component: GateEntryMain,
            },
            {
              id: "gate-entry-add",
              path: "gate-entry/add",
              Component: AddGateEntry,
            },
            {
              id: "gate-entry-edit",
              path: "gate-entry/edit/:id",
              Component: EditGateEntry,
            },
            {
              id: "gate-entry-info",
              path: "gate-entry/information/:id",
              Component: GateEntryRegistryInfo,
            },
            {
              id: "material-pass",
              path: "material-pass",
              Component: MGPMain,
            },
            {
              id: "material-pass-add",
              path: "material-pass/add",
              Component: AddMGP,
            },
            {
              id: "material-pass-edit",
              path: "material-pass/edit/:id",
              Component: EditMaterialGatePass,
            },
            {
              id: "material-pass-info",
              path: "material-pass/information/:id",
              Component: MaterialGatePassInfo,
            },
            {
              id: "visitor-record",
              path: "visitor-records",
              Component: VRMain,
            },
            {
              id: "visitor-record-add",
              path: "visitor-records/add",
              Component: AddVisitorRecord,
            },
            {
              id: "visitor-record-edit",
              path: "visitor-records/edit/:id",
              Component: EditVisitorRecord,
            },
            {
              id: "visitor-record-info",
              path: "visitor-records/information/:id",
              Component: VisitorRecordsInfo,
            },
          ],
        },
        {
          id: "quality-management",
          path: "/quality-management",
          children: [
            {
              id: "quality-master",
              path: "quality-master",
              Component: QualityMasterMain,
            },
            {
              id: "quality-master-add",
              path: "quality-master/add",
              Component: AddQualityMaster,
            },
            {
              id: "quality-master-edit",
              path: "quality-master/edit/:id",
              Component: EditQualityMaster,
            },
            {
              id: "quality-master-info",
              path: "quality-master/information/:id",
              Component: QualityMasterInfo,
            },
            {
              id: "quality-reports",
              path: "quality-reports",
              Component: QualityReportMain,
            },
            {
              id: "quality-reports-item",
              path: "quality-reports/items/:salesOrderId",
              Component: QualityReportProduct,
            },
            {
              id: "quality-reports-add",
              path: "quality-reports/add",
              Component: AddQualityReport,
            },
            {
              id: "quality-reports-edit",
              path: "quality-reports/edit/:id",
              Component: EditQualityMaster,
            },
            {
              id: "quality-reports-info",
              path: "/quality-management/quality-reports/information/item/:id",
              Component: QualityReportInfoPage,
            },
          ],
        },
        {
          id: "invoice",
          path: "/invoice",
          children: [
            {
              id: "invoice-main",
              path: "",
              Component: InvoiceMain,
            },
            {
              id: "invoice-manufacturing-add",
              path: "manufacturing/add",
              Component: AddManufacturingInvoice,
            },
            {
              id: "invoice-manufacturing-edit",
              path: "manufacturing/edit/:id",
              Component: InvoiceManufacturingEdit,
            },
            {
              id: "invoice-trading-add",
              path: "trading/add",
              Component: AddTradingInvoice,
            },
            {
              id: "invoice-trading-edit",
              path: "trading/edit/:id",
              Component: InvoiceTradingEdit,
            },
            {
              id: "invoice-service-add",
              path: "service/add",
              Component: AddServiceInvoice,
            },
            {
              id: "invoice-service-edit",
              path: "service/edit/:id",
              Component: InvoiceServiceEdit,
            },
            {
              id: "invoice-info",
              path: "information/:id",
              Component: InvoiceInfoMain,
            },
            {
              id: "invoice-info-add-item",
              path: "information/:id/add-item",
              Component: AddInvoiceItems,
            },
            {
              id: "invoice-info-edit-item",
              path: "information/:id/edit-item/:itemId",
              Component: InvoiceItemEdit,
            },
            {
              id: "invoice-info-view-item",
              path: "information/:id/view-item/:itemId",
              Component: InvoiceItemView,
            },
          ],
        },
        {
          id: "installation",
          path: "/installation",
          children: [
            {
              id: "installation-plan",
              path: "installation-plan",
              Component: InstallationPlan,
            },
            {
              id: "installation-plan-order-info",
              path: "installation-plan/order/:orderId",
              Component: InstallationPlanOrderInfo,
            },
            {
              id: "installation-management",
              path: "installation-management",
              Component: InstallationManagement,
            },
            {
              id: "installation-management-order-info",
              path: "installation-management/order/:orderId",
              Component: InstallationManagementOrderInfo,
            },
          ],
        },
        {
          id: "hrms",
          path: "/hrms",
          children: [
            {
              id: "employee-management-main",
              path: "employee-management",
              Component: EmployeeManagementMain,
            },
            {
              id: "employee-management-add",
              path: "employee-management/add",
              Component: AddEmployee,
            },
            {
              id: "employee-management-edit",
              path: "employee-management/edit/:id",
              Component: EditEmployee,
            },
            {
              id: "employee-management-info",
              path: "employee-management/information/:id",
              Component: EmployeeInfo,
            },
            {
              id: "performance-review-main",
              path: "performance-review",
              Component: PerformanceMain,
            },
            {
              id: "performance-review-add",
              path: "performance-review/add",
              Component: AddPerformance,
            },
            {
              id: "performance-review-edit",
              path: "performance-review/edit/:id",
              Component: EditPerformance,
            },
            {
              id: "performance-review-info",
              path: "performance-review/information/:id",
              Component: PerformanceInfo,
            },
            {
              id: "attendance-main",
              path: "attendance-tracking",
              Component: AttendanceMain,
            },
            {
              id: "daily-attendance-add",
              path: "attendance-tracking/daily-attendance/employee/add",
              Component: AddDailyAttendance,
            },
            {
              id: "daily-attendance-labour-add",
              path: "attendance-tracking/daily-attendance/labour/add",
              Component: AddLabourDailyAttendance ,
            },
            {
              id: "daily-attendance-edit",
              path: "attendance-tracking/daily-attendance/edit/:id",
              Component: EditDailyAttendance,
            },
            {
              id: "daily-attendance-labour-edit",
              path: "attendance-tracking/daily-attendance/labour/edit/:id",
              Component: EditLabourDailyAttendance,
            },
            {
              id: "daily-attendance-info",
              path: "attendance-tracking/daily-attendance/information/:id",
              Component: DailyAttendanceInfo,
            },
            {
              id: "daily-attendance-labour-info",
              path: "attendance-tracking/daily-attendance/labour/information/:id",
              Component: LabourDailyAttendanceInfo,
            },
            {
              id: "monthly-attendance-add",
              path: "attendance-tracking/monthly-attendance/add",
              Component: AddMonthlyAttendance,
            },
            {
              id: "monthly-attendance-edit",
              path: "attendance-tracking/monthly-attendance/edit/:id",
              Component: EditMonthlyAttendance,
            },
            {
              id: "monthly-attendance-info",
              path: "attendance-tracking/monthly-attendance/information/:id",
              Component: MonthlyAttendanceInfo,
            },
            {
              id: "monthly-attendance-labour-info",
              path: "attendance-tracking/monthly-attendance/labour/information/:id",
              Component: LabourMonthlyAttendanceInfo,
            },
            {
              id: "leave-approval-main",
              path: "leave-approval",
              Component: LeaveApprovalMain,
            },
            {
              id: "leave-tracking-main",
              path: "leave-tracking",
              Component: LeaveTrackingMain,
            },
            {
              id: "leave-tracking-add",
              path: "leave-tracking/add",
              Component: AddLeave,
            },
            {
              id: "leave-tracking-edit",
              path: "leave-tracking/edit/:id",
              Component: EditLeave,
            },
            {
              id: "leave-tracking-info",
              path: "leave-tracking/information/:id",
              Component: LeaveInfo,
            },
            {
              id: "payroll",
              path: "payroll",
              Component: PayrollMain,
            },
            {
              id: "payroll-manage-pay-details",
              path: "payroll/manage-pay-details",
              Component: ManagePayDetails,
            },
            {
              id: "payroll-add-advance-ledger",
              path: "payroll/add-advance-ledger",
              Component: AddAdvanceLedger,
            },
            {
              id: "payroll-add-payslip",
              path: "payroll/add-payslip",
              Component: AddPayslip,
            },
            {
              id: "payroll-add-payslip-labour",
              path: "payroll/add-payslip-labour",
              Component: AddPayslipLabour,
            },
            
          ],
        },
      ],
    },
  ]);

  return <RouterProvider router={router} fallbackElement={<p>Initial Load...</p>} />;
}
