export interface MachineDetails {
    machineID: string;
    name: string;
    type: string; //Raw Material, Packing Material, Finished Goods, Packed Goods, Standard Goods, Internal Consumables, Sub Assembly Goods, Semi Furnished Goods
    modelNo: string;
    hsnNo: string;
    itemCode: string;
    specifications: string;
    criticalityLevel: string; // High, Medium, Low
    installationDate: string;
    warrantyExpiryDate: string;
}

export interface MaintenanceLogs {
    logID: string;
    machineID: string;
    maintenanceDate: string;
    maintenanceType: string;
    performedBy: string;
    nextScheduledDate: string;
    downTime: string;
    observations: {
        text: string;
        status: "normal" | "critical" | "completed";
    }[];
}

export interface MaintenanceSchedule {
    scheduleID: string;
    machineID: string;
    maintenanceType: string;
    frequency: string; //daily, weekly, monthly, quarterly, bi-annually, annually
    lastMaintenanceDate: string;
    dueDate: string;
    alertbeforeDays: string;
    assignedTo: string;
}