const baseLinks = [
  {
    name: "Item Master",
    iconSrc: "/icons/item-master.png",
    placeholder_path: "/item-master",
    subLinks: [
      {
        name: "Raw Material",
        path: "/item-master/raw-material",
      },
      {
        name: "Packing Material",
        path: "/item-master/packing-material",
      },
      {
        name: "Finished Goods",
        path: "/item-master/finished-goods",
      },
      {
        name: "Packed Goods",
        path: "/item-master/packed-goods",
      },
      {
        name: "Standard Goods",
        path: "/item-master/standard-goods",
      },
      {
        name: "Internal Consumables",
        path: "/item-master/internal-consumables",
      },
      {
        name: "Sub Assembly Goods",
        path: "/item-master/sub-assembly-goods",
      },
      {
        name: "Semi Furnished Goods",
        path: "/item-master/semi-furnished-goods",
      },
      {
        name: "Services",
        path: "/item-master/services",
      },
    ],
  },
  {
    name: "Inventory & Stock",
    iconSrc: "/icons/inventory.png",
    placeholder_path: "/inventory-stock",
    subLinks: [
      {
        name: "Raw Material",
        path: "/inventory-stock/raw-material",
      },
      {
        name: "Packing Material",
        path: "/inventory-stock/packing-material",
      },
      {
        name: "Finished Goods",
        path: "/inventory-stock/finished-goods",
      },
      {
        name: "Packed Goods",
        path: "/inventory-stock/packed-goods",
      },
      {
        name: "Standard Goods",
        path: "/inventory-stock/standard-goods",
      },
      {
        name: "Internal Consumables",
        path: "/inventory-stock/internal-consumables",
      },
      {
        name: "Sub Assembly Goods",
        path: "/inventory-stock/sub-assembly-goods",
      },
      {
        name: "Semi Furnished Goods",
        path: "/inventory-stock/semi-furnished-goods",
      },
      {
        name: "Machine Maintenance",
        path: "/inventory-stock/machine-maintenance",
      },
    ],
  },
  {
    name: "Machine Maintenance",
    iconSrc: "/icons/contractor.png",
    path: "/machine-maintenance",
  },
  {
    name: "Vendor",
    iconSrc: "/icons/vendor.png",
    placeholder_path: "/vendor",
    subLinks: [
      {
        name: "New Vendor",
        path: "/vendor/new-vendor",
      },
      {
        name: "Current Vendor",
        path: "/vendor/current-vendor",
      },
      {
        name: "Vendor Evaluation",
        path: "/vendor/vendor-evaluation",
      },
    ],
  },
  // {
  //   name: "Contractor Managem..",
  //   iconSrc: "/icons/contractor.png",
  //   placeholder_path: "/contractor-management",
  //   subLinks: [
  //     {
  //       name: "New Contractor",
  //       path: "/contractor-management/new-contractor",
  //     },
  //     {
  //       name: "Current Contractor",
  //       path: "/contractor-management/current-contractor",
  //     },
  //   ],
  // },
  {
    name: "Customers",
    iconSrc: "/icons/customer.png",
    path: "/customers",
  },
  {
    name: "CRM",
    iconSrc: "/icons/crm.png",
    placeholder_path: "/crm",
    subLinks: [
      {
        name: "Enquiry",
        path: "/crm/enquiry",
      },
      {
        name: "Quotation",
        path: "/crm/quotation",
      },
      {
        name: "Sales Order",
        path: "/crm/sales-order",
      },
      {
        name: "Closed Order",
        path: "/crm/closed-order",
      },
    ],
  },
  {
    name: "Orders",
    iconSrc: "/icons/po.png",
    placeholder_path: "",
    subLinks: [
      {
        name: "Purchase Order",
        path: "/purchase-order",
      },
      {
        name: "Work Order",
        path: "/planning/workorder",
      },
    ],
  },
  {
    name: "Planning",
    iconSrc: "/icons/planning.png",
    placeholder_path: "/planning",
    subLinks: [
      {
        name: "BOM",
        path: "/planning/BOM",
      },
      {
        name: "BOM Master",
        path: "/planning/bom-master",
      },
      {
        name: "MRP",
        path: "/planning/MRP",
      },
      {
        name: "Activity Master",
        path: "/planning/activity",
      },
      {
        name: "Production Plan",
        path: "/planning/production-plan",
      },
      // {
      //   name: "Production Management",
      //   path: "/planning/production-management",
      // },
      {
          name: "Workorder",
          path: "/planning/workorder",
        },
    ],
  },
  {
    name: "Production Management",
    iconSrc: "/icons/planning.png",
    path: "/planning/production-management",
  },
  {
    name: "Gate Management",
    iconSrc: "/icons/gate.png",
    placeholder_path: "/gate-management",
    subLinks: [
      {
        name: "Visitor Records",
        path: "/gate-management/visitor-records",
      },
      {
        name: "Gate Entry Registry",
        path: "/gate-management/gate-entry",
      },
      {
        name: "Material Gate Pass",
        path: "/gate-management/material-pass",
      },
    ],
  },
  {
    name: "Quality Management",
    iconSrc: "/icons/quality.png",
    placeholder_path: "/quality-management",
    subLinks: [
      {
        name: "Quality Master",
        path: "/quality-management/quality-master",
      },
      {
        name: "Quality Reports",
        path: "/quality-management/quality-reports",
      },
    ],
  },
  {
    name: "Invoice",
    iconSrc: "/icons/invoice.png",
    path: "/invoice",
  },
  {
    name: "Installation",
    iconSrc: "/icons/installation.png",
    placeholder_path: "/installation",
    subLinks: [
      {
        name: "Installation Plan",
        path: "/installation/installation-plan",
      },
      {
        name: "Installation Management",
        path: "/installation/installation-management",
      },
    ],
  },
  {
    name: "HRMS",
    iconSrc: "/icons/hr.png",
    placeholder_path: "/hrms",
    subLinks: [
      {
        name: "Employee Information",
        path: "/hrms/employee-management",
      },
      {
        name: "Attendance Tracking",
        path: "/hrms/attendance-tracking",
      },
      {
        name: "Leave Approval",
        path: "/hrms/leave-approval",
      },
      {
        name: "Leave Tracking",
        path: "/hrms/leave-tracking",
      },
      {
        name: "Payroll",
        path: "/hrms/payroll",
      },
      {
        name: "Performance Review",
        path: "/hrms/performance-review",
      },
    ],
  },
  {
    name: "My Organization",
    iconSrc: "/icons/myorg.png",
    subLinks: [
      {
        name: "Locations",
        path: "/my-organization/locations",
      },
    ],
  },
];

export { baseLinks };
