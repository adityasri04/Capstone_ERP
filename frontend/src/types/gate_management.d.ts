export interface GateEntryRegistry {
    entryId: string;
    databaseId: number;
    entryType: string;
    entryDate: string;
    entryTime: string;
    employeeName: string;
    idType: string;
    idNumber: string;
    purposeOfVisit: string;
    departmentToVisit: string;
    authorizedBy: string;
    gatePassNo: string;
    remarks: string;
}

export interface MaterialGatePass {
    passId: string;
    passType: string; // inward, outward
    entryDate: string;
    entryTime: string;
    materialDescription: string;
    vehicleNo: string;
    vendorOrCustomerName: string;
    status: string; // open, closed, rejected
}

export interface VisitorRecords {
    entryId: any;
    visitorId: string;
    visitorName: string;
    contactNo: string;
    purposeOfVisit: string;
    departmentToVisit: string;
    authorizedBy: string;
    gatePassNo: string;
    entryDate: string;
    entryTime: string;
    passIssued: string; // pending, approved, rejected
    visitorType: string; // staff visitor, labour
}
