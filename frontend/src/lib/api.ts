import { Enquiry } from "@/types/crm_enquiry";
import {Quotation} from "@/types/crm_quotation";
import { Store } from "@reduxjs/toolkit";
import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});

export function setupApiInterceptors(store: Store) {
  api.interceptors.request.use(function (config) {
    const token = store?.getState()?.auth?.user?.token;
    config.headers.Authorization = "Bearer " + token;
    return config;
  });
}

export function setupUnauthToast() {
  api.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response.status === 403) {
        toast.error("403 Unauthorized, Not allowed to access the resource");
      }
      return Promise.reject(error);
    }
  );
}

export async function createRawMaterial(data: any) {
  return api.post("/raw_materials", data);
}

export async function createPackingMaterial(data: any) {
  return api.post("/packing_materials", data);
}

export async function createFinisedGoods(data: any) {
  return api.post("/finished_goods", data);
}
export async function createStandardGoods(data: any) {
  return api.post("/standard_goods", data);
}
export async function createInternalConsumables(data: any) {
  return api.post("/internal_consumables", data);
}
export async function createSubAssemblyGoods(data: any) {
  return api.post("/sub_assembly_goods", data);
}

export async function createSemiFurnishedGoods(data: any) {
  return api.post("/semi_furnished_goods", data);
}

export async function createPackedGoods(data: any) {
  return api.post("/packed_goods", data);
}

export async function getRawMaterials() {
  const response = await api.get("/raw_materials");
  return response.data.payload; // backend uses { status, message, payload }
}

export async function getPackingMaterials() {
  const response = await api.get("/packing_materials");
  return response.data.payload;
}

export async function getFinishedGoods() {
  const response = await api.get("/finished_goods");
  return response.data.payload;
}

export async function getPackedGoods() {
  const response = await api.get("/packed_goods");
  return response.data.payload;
}

export async function getStandardGoods() {
  const response = await api.get("/item-master", { params: { item_type: 2 } });
  const items = response.data.payload || [];
  return items.map((item: any) => ({ ...item, id: item.item_id }));
}

export async function getInternalConsumables() {
  const response = await api.get("/internal_consumables");
  return response.data.payload;
}

export async function getSubAssemblyGoods() {
  const response = await api.get("/sub_assembly_goods");
    if (!response || !response.data || !response.data.payload) {
    console.error("Unexpected API response for Sub Assembly Goods:", response);
    return [];
  }
  return response.data.payload;
}

export async function getSemiFurnishedGoods() {
  const response = await api.get("/semi_furnished_goods");
  return response.data.payload;
}

export async function getRawMaterialById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 1 } });
  return response.data.payload;
}

export async function getRawMaterialDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

export async function getPackingMaterialById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 7 } });
  return response.data.payload;
}

export async function getPackingMaterialDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

export async function getFinishedGoodsById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 5 } });
  return response.data.payload;
}

export async function getPackedGoodsById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 8 } });
  return response.data.payload;
}

export async function getStandardGoodsById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 2 } });
  return response.data.payload;
}

export async function getStandardGoodsDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

export async function getInternalConsumablesById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 3 } });
  return response.data.payload;
}

export async function getInternalConsumablesDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

export async function getSubAssemblyGoodsById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 4 } });
  return response.data.payload;
}

export async function getSubAssemblyGoodsDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

export async function getSemiFurnishedGoodsById(id: string | number) {
  const response = await api.get(`/item-master/${id}`, { params: { item_type: 6 } });
  return response.data.payload;
}

export async function getSemiFurnishedGoodsDependencies(id: string | number) {
  const response = await api.get(`/semi_furnished_goods/${id}/dependencies`);
  return response.data.payload;
}

export async function updateRawMaterial(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updatePackingMaterial(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updateFinishedGoods(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updatePackedGoods(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updateStandardGoods(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updateInternalConsumables(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updateSubAssemblyGoods(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function updateSemiFurnishedGoods(id: string | number, data: any) {
  return api.put(`/item-master/${id}`, data);
}

export async function deleteSemiFurnishedGoods(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/semi_furnished_goods/${id}`, { params });
}

export async function deleteSubAssemblyGoods(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/sub_assembly_goods/${id}`, { params });
}

export async function deleteInternalConsumables(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/internal_consumables/${id}`, { params });
}

export async function deleteStandardGoods(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/standard_goods/${id}`, { params });
}

export async function deletePackedGoods(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/item-master/${id}`, { params });
}

export async function deleteFinishedGoods(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/item-master/${id}`, { params });
}

export async function deletePackingMaterial(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/packing_materials/${id}`, { params });
}

export async function deleteRawMaterial(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/raw_materials/${id}`, { params });
}

export async function createRawMaterialInwardAR(data: any) {
  return api.post("/inward/raw_materials", data);
}

export async function getRawMaterialInwardAR() {
  const response = await api.get("/inward/raw_materials/inward");
  return response.data.payload;
}

export async function getRawMaterialInwardARById(id: string | number) {
  const response = await api.get(`/inward/raw_materials/inward/${id}`);
  return response.data.payload;
}

export async function createFinishedGoodsInwardAR(data: any) {
  return api.post("/inward/finished_goods", data);
}

export async function getFinishedGoodsInwardAR() {
  const response = await api.get("/inward/finished_goods");
  return response.data.payload;
}

export async function createSubAssemblyGoodsInwardAR(data: any) {
  return api.post("/sub_assembly_goods/inward", data);
}

export async function getSubAssemblyGoodsInwardAR() {
  const response = await api.get("/sub_assembly_goods/inward");
  return response.data.payload;
}

export async function createSemiFurnishedGoodsInwardAR(data: any) {
  return api.post("/semi_furnished_goods/inward", data);
}

export async function getSemiFurnishedGoodsInwardAR() {
  const response = await api.get("/semi_furnished_goods/inward");
  return response.data.payload;
}

export async function createSemiFurnishedGoodsUsed(data: any) {
  return api.post("/semi_furnished_goods/used", data);
}

export async function getSemiFurnishedGoodsUsed() {
  const response = await api.get("/semi_furnished_goods/used");
  return response.data.payload;
}

// Packed Goods Inventory API functions
export async function createPackedGoodsInwardAR(data: any) {
  return api.post("/inventory/packed_goods/inward", data);
}

export async function getPackedGoodsInwardAR() {
  const response = await api.get("/inventory/packed_goods/inward");
  return response.data.payload;
}

export async function createPackedGoodsUsed(data: any) {
  return api.post("/inventory/packed_goods/used", data);
}

export async function getPackedGoodsUsed() {
  const response = await api.get("/inventory/packed_goods/used");
  return response.data.payload;
}

export async function getBatchesForItem(itemCode: string, itemTypeId: number) {
  const response = await api.get("/inventory/batches", { 
    params: { item_code: itemCode, item_type_id: itemTypeId } 
  });
  return response.data.payload;
}

export async function getAvailableItemsForUsed(itemTypeId: number) {
  const response = await api.get("/inventory/available_items_for_used", { 
    params: { item_type_id: itemTypeId } 
  });
  return response.data.payload;
}

export async function getAvailableItemsForDisposed(itemTypeId: number) {
  const response = await api.get("/inventory/available_items_for_disposed", { 
    params: { item_type_id: itemTypeId } 
  });
  return response.data.payload;
}

// Generic functions for all inventory types
export async function getUsedEntries(itemTypeId: number) {
  const response = await api.get(`/inventory/used/${itemTypeId}`);
  return response.data.payload;
}

export async function createUsedEntry(itemTypeId: number, data: any) {
  return api.post(`/inventory/used/${itemTypeId}`, data);
}

// Generic functions for inward entries
export async function getInwardEntries(itemTypeId: number) {
  const response = await api.get(`/inventory/inward/${itemTypeId}`);
  return response.data.payload;
}

export async function createInwardEntry(itemTypeId: number, data: any) {
  return api.post(`/inventory/inward/${itemTypeId}`, data);
}
export async function createItem(data: any) {
  return api.post("/item-master", data);
}

export async function getItems(params: { item_type?: number|string } = {}) {
  // Pass item_type as query param if provided
  const response = await api.get("/item-master", { params });
  // Map item_id to id and item_name to name for frontend compatibility
  const items = response.data.payload || [];
  return items.map((item: any) => ({ 
    ...item, 
    id: item.item_id,
    name: item.item_name || item.name // Map item_name to name for frontend compatibility
  }));
}

export async function deleteItem(id: string | number, cascade: boolean = false) {
  const params = cascade ? { cascade: 'true' } : {};
  return api.delete(`/item-master/${id}`, { params });
}

export async function createItemMaster(data: any) {
  return api.post("/item-master", data);
}

export async function createPackingMaterialInwardAR(data: any) {
  return api.post("/inward/packing_materials", data);
}

export async function getLocations() {
  const response = await api.get("/locations");
  return response.data.payload;
}

export async function createVendor(data: any) {
  return api.post("/vendors", data);
}

export async function getVendors(status?: 'Pending' | 'Approved' | 'Rejected') {
  const params = status ? { status } : {};
  const response = await api.get("/vendors", { params });
  console.log(response);
  const vendors = response.data.payload || [];
  // Map vendor_id to id and name_of_company to name for frontend compatibility
  return vendors.map((vendor: any) => ({
    ...vendor,
    id: vendor.vendor_id,
    name: vendor.name_of_company || vendor.name
  }));
}

export async function getVendorById(id: string | number) {
  const response = await api.get(`/vendors/${id}`);
  return response.data.payload;
}

export async function updateVendor(id: string | number, data: any) {
  return api.patch(`/vendors/${id}`, data);
}

export async function deleteVendor(id: string | number) {
  return api.delete(`/vendors/${id}`);
}

export async function approveVendor(id: string | number) {
  return api.patch(`/vendors/${id}/approve`);
}

// Delete inventory entry
export async function deleteInventoryEntry(id: string | number) {
  return api.delete(`/inventory/${id}`);
}

// Delete all inventory entries for a given item type and batch number (used for Closing Stock delete)
export async function deleteInventoryByBatch(itemTypeId: number, batchNo: string) {
  return api.delete(`/inventory/by-batch`, { params: { item_type_id: itemTypeId, self_batch_no: batchNo } });
}

// Disposed inventory functions
export async function addDisposedEntry(itemTypeId: string, data: any) {
  const response = await api.post(`/inventory/disposed/${itemTypeId}`, data);
  return response.data;
}

export async function getDisposedEntries(itemTypeId: string) {
  const response = await api.get(`/inventory/disposed/${itemTypeId}`);
  return response.data.payload;
}

export async function getDisposedEntryById(id: string, itemTypeId: string) {
  const response = await api.get(`/inventory/${id}?item_type_id=${itemTypeId}`);
  return response.data.payload;
}

export async function updateDisposedEntry(id: string, data: any) {
  const response = await api.put(`/inventory/disposed/${id}`, data);
  return response.data;
}

// Closing stock APIs
export async function getClosingStock(itemTypeId: number) {
  const response = await api.get(`/inventory/closing_stock/${itemTypeId}`);
  return response.data.payload;
}

export async function getClosingStockDetails(itemTypeId: number, batchNo: string) {
  const response = await api.get(`/inventory/closing_stock/${itemTypeId}`, {
    params: { self_batch_no: batchNo }
  });
  return response.data.payload;
}

// Recovery entries (generic via inventory filters)
export async function getRecoveryEntries(itemTypeId: number) {
  const response = await api.get(`/inventory`, { params: { item_type_id: itemTypeId, inventory_type_id: 5 } });
  return response.data.payload;
}

// Generic create inventory entry (supports inventory_type_id: 5 for Recovery)
export async function createInventoryEntry(data: any) {
  const response = await api.post(`/inventory`, data);
  return response.data;
}

// Customer management functions
export async function getCustomers(type: "customer" | "dealer") {
  const response = await api.get(`/customers${type === "dealer" ? "/dealers" : ""}`);
  return response.data.payload; // Ensure the backend returns a `payload` key
}

export async function updateCustomerSummary() {
  const response = await api.post("/customers/update-summary");
  return response.data.message;
}

export async function getCustomerById(id: string) {
  const response = await api.get(`/customers/${id}`);
  return response.data.payload;
}

export async function createCustomer(data: any) {
  return api.post("/customers", data);
}

// End Customer management functions
export async function createEndCustomer(dealerName: string, endCustomerName: string) {
  const response = await api.post("/customers/end-customers", {
    dealer_name: dealerName,
    end_customer_name: endCustomerName,
  });
  return response.data;
}

export async function getEndCustomersByDealer(dealerName: string) {
  const response = await api.get("/customers/end-customers/by-dealer", {
    params: { dealer_name: dealerName },
  });
  return response.data.payload;
}

export async function getEndCustomersByCustomerName(customerName: string) {
  const response = await api.get("/customers/end-customers/by-customer-name", {
    params: { customer_name: customerName },
  });
  return response.data.payload;
}

export async function getAllEndCustomers() {
  const response = await api.get("/customers/end-customers");
  return response.data.payload;
}

export async function deleteEndCustomer(id: number) {
  const response = await api.delete(`/customers/end-customers/${id}`);
  return response.data;
}

export async function getDealerAnalytics(customerId: string) {
  const response = await api.get(`/customers/${customerId}/analytics`);
  return response.data.payload;
}

export async function updateCustomer({ id, data }: { id: string; data: any }) {
  return api.patch(`/customers/${id}`, data);
}

export async function deleteCustomer(id: string) {
  return api.delete(`/customers/${id}`);
}

// Contractor management functions
export async function createContractor(data: any) {
  return api.post("/contractors", data);
}

export async function getContractors(status?: 'Yes' | 'No') {
  const params = status ? { status } : {};
  const response = await api.get("/contractors", { params });
  return response.data.payload || [];
}

export async function deleteContractor(id: string | number) {
  return api.delete(`/contractors/${id}`);
}

export async function approveContractor(id: string | number) {
  return api.patch(`/contractors/${id}/approve`);
}

export async function getContractorsByType(type: string) {
  const response = await api.get("/contractors", { params: { type } });
  return response.data.payload;
}

export async function getContractorHistory(contractorId: string | number) {
  const response = await api.get(`/contractors/${contractorId}/history`);
  return response.data.payload;
}

export async function addContractorHistory({ contractorId, data }: { contractorId: string; data: any }) {
  return api.post(`/contractors/${contractorId}/history`, data);
}

export async function updateContractor({ id, data }: { id: string; data: any }) {
  return api.patch(`/contractors/${id}`, data);
}

export async function getContractorById(id: string) {
  const response = await api.get(`/contractors/${id}`);
  return response.data.payload;
}

export async function getContractorHistoryById(contractorId: string | number, historyId: string | number) {
  const response = await api.get(`/contractors/${contractorId}/history/${historyId}`);
  return response.data.payload;
}

export async function updateContractorHistory(contractorId: string | number, historyId: string | number, data: any) {
  return api.put(`/contractors/${contractorId}/history/${historyId}`, data);
}

export async function deleteContractorHistory(contractorId: string | number, historyId: string | number) {
  return api.delete(`/contractors/${contractorId}/history/${historyId}`);
}

// Licence management functions
export async function getLicences(holderId: string, holderType: 'Vendor' | 'Contractor') {
  let url = '';
  if (holderType === 'Vendor') {
    url = `/vendors/${holderId}/licences`;
  } else if (holderType === 'Contractor') {
    url = `/contractors/${holderId}/licences`;
  } else {
    throw new Error("Invalid holder type for licences");
  }
  const response = await api.get(url);
  return response.data.payload;
}

export async function createLicence(holderId: string, holderType: 'Vendor' | 'Contractor', licenceData: any) {
  let url = '';
  if (holderType === 'Vendor') {
    url = `/vendors/${holderId}/licences`;
  } else if (holderType === 'Contractor') {
    url = `/contractors/${holderId}/licences`;
  } else {
    throw new Error("Invalid holder type for licences");
  }
  return api.post(url, licenceData);
}

export async function getAllEnquiry(): Promise<Enquiry[]> {
  const response = await api.get('/enquiry');
  return response.data.payload; 
}

// Enhanced API functions for complete data fetching
export async function getItemById(id: string | number, itemType: number) {
  const response = await api.get(`/item-master/${id}`, { 
    params: { item_type: itemType } 
  });
  return response.data.payload;
}

export async function getItemDependencies(id: string | number) {
  const response = await api.get(`/item-master/${id}/dependencies`);
  return response.data.payload;
}

// Enhanced function to get all related data for forms
export async function getFormData(itemTypeId: number) {
  try {
    const [items, locations, vendors] = await Promise.all([
      getItems({ item_type: itemTypeId }),
      getLocations(),
      getVendors()
    ]);
    
    return {
      items: items || [],
      locations: locations || [],
      vendors: vendors || []
    };
  } catch (error) {
    console.error("Error fetching form data:", error);
    throw error;
  }
}

// Enhanced function to get inventory entry by ID with all related data
export async function getInventoryEntryById(id: string | number, itemTypeId: number) {
  const response = await api.get(`/inventory/${id}`, { params: { item_type_id: itemTypeId } });
  return response.data.payload;
}

// Get inventory items from the inventory table (not item master)
export async function getInventoryItems(filters: { item_type_id?: number | string, inventory_type_id?: number | string } = {}) {
  const response = await api.get("/inventory", { params: filters });
  return response.data.payload;
}

export async function updateInventoryEntry(id: string | number, data: any) {
  return api.put(`/inventory/${id}`, data);
}

// Enhanced function to get all inventory data for a specific type
export async function getInventoryData(itemTypeId: number) {
  try {
    const [inwardEntries, usedEntries] = await Promise.all([
      getInwardEntries(itemTypeId),
      getUsedEntries(itemTypeId)
    ]);
    
    return {
      inward: inwardEntries || [],
      used: usedEntries || []
    };
  } catch (error) {
    console.error("Error fetching inventory data:", error);
    throw error;
  }
}

// Enhanced function to get vendor with all related data
export async function getVendorWithDetails(id: string | number) {
  try {
    const [vendor, quotations, items, licences] = await Promise.all([
      api.get(`/vendors/${id}`),
      api.get(`/vendors/${id}/quotations`),
      api.get(`/vendors/${id}/items`),
      api.get(`/vendors/${id}/licences`)
    ]);
    
    return {
      vendor: vendor.data.payload,
      quotations: quotations.data.payload,
      items: items.data.payload,
      licences: licences.data.payload
    };
  } catch (error) {
    console.error("Error fetching vendor details:", error);
    throw error;
  }
}

// Enhanced function to get user with all related data
export async function getUserWithDetails(id: string | number) {
  try {
    const [user, roles, locations] = await Promise.all([
      api.get(`/users/${id}`),
      api.get("/roles"),
      api.get("/locations")
    ]);
    
    return {
      user: user.data.payload,
      roles: roles.data.payload,
      locations: locations.data.payload
    };
  } catch (error) {
    console.error("Error fetching user details:", error);
    throw error;
  }
}

// Enhanced function to get location with all related data
export async function getLocationWithDetails(id: string | number) {
  try {
    const [location, managers] = await Promise.all([
      api.get(`/locations/${id}`),
      api.get("/users")
    ]);
    
    return {
      location: location.data.payload,
      managers: managers.data.payload || []
    };
  } catch (error) {
    console.error("Error fetching location details:", error);
    throw error;
  }
}

// Enhanced function to get customer with all related data
export async function getCustomerWithDetails(id: string | number) {
  try {
    const [customer, orders, history] = await Promise.all([
      api.get(`/customers/${id}`),
      api.get(`/customers/${id}/orders`),
      api.get(`/customers/${id}/history`)
    ]);
    
    return {
      customer: customer.data.payload,
      orders: orders.data.payload,
      history: history.data.payload
    };
  } catch (error) {
    console.error("Error fetching customer details:", error);
    throw error;
  }
}

// Enhanced function to get contractor with all related data
export async function getContractorWithDetails(id: string | number) {
  try {
    const [contractor, licences, history] = await Promise.all([
      api.get(`/contractors/${id}`),
      api.get(`/contractors/${id}/licences`),
      api.get(`/contractors/${id}/history`)
    ]);
    
    return {
      contractor: contractor.data.payload,
      licences: licences.data.payload,
      history: history.data.payload
    };
  } catch (error) {
    console.error("Error fetching contractor details:", error);
    throw error;
  }
}

// Enhanced function to get all settings data
export async function getSettingsData() {
  try {
    const [companyDetails, bankDetails, roles, locations, users] = await Promise.all([
      api.get("/admin/company-details"),
      api.get("/admin/bank-details"),
      api.get("/roles"),
      api.get("/locations"),
      api.get("/users")
    ]);
    
    return {
      company: companyDetails.data.payload,
      bank: bankDetails.data.payload,
      roles: roles.data.payload,
      locations: locations.data.payload,
      users: users.data.payload
    };
  } catch (error) {
    console.error("Error fetching settings data:", error);
    throw error;
  }
}

// Enhanced function to get all dashboard data
export async function getDashboardData() {
  try {
    const [inventory, vendors, customers, contractors] = await Promise.all([
      api.get("/inventory/summary"),
      api.get("/vendors/summary"),
      api.get("/customers/summary"),
      api.get("/contractors/summary")
    ]);
    
    return {
      inventory: inventory.data.payload,
      vendors: vendors.data.payload,
      customers: customers.data.payload,
      contractors: contractors.data.payload
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    throw error;
  }
}

export async function getEnquiryById(id: string | number): Promise<Enquiry> {
    const response = await api.get(`/enquiry/${id}`);
    return response.data.payload;
}


export function createEnquiry(data: { customer_name: string; items: { item_name: string; quantity: number }[] }) {
    return api.post('/enquiry', data);
}

export function updateEnquiryStatus(id: string | number, status: 'new' | 'closed' | 'contacted') {
    return api.patch(`/enquiry/${id}/status`, { status });
}

export async function getCustomerDetailsByName(name: string) {
    const response = await api.get(`/enquiry/customer-details/${name}`);
    return response.data.payload;
}
export async function searchItems(term: string) {
    const response = await api.get(`/enquiry/search-items?q=${term}`);
    return response.data.payload;
}

export async function searchCustomers(query: string) {
  const response = await api.get(`/customers/search?q=${query}`);
  return response.data.payload;
}

export function addItemToEnquiry(enquiryId: string, itemData: { item_name: string; quantity: number }) {
    return api.post(`/enquiry/${enquiryId}/items`, itemData);
}


export function deleteEnquiryItem(enquiryId: string, itemId: number) {
    return api.delete(`/enquiry/${enquiryId}/items/${itemId}`);
}

export function updateEnquiry(id: string, data: any) {
  return api.patch(`/enquiry/${id}`, data);
}
export async function getAllQuotations() {
  const response = await api.get('/quotations');
  return response.data.payload;
}

export function deleteEnquiry(id: string | number) {
  return api.delete(`/enquiry/${id}`);
}

/**
 * Fetches a single quotation by its ID, including its items.
 */
export async function getQuotationById(id: string) {
  const response = await api.get(`/quotations/${id}`);
  return response.data.payload;
}

/**
 * Creates a new quotation.
 */
export function createQuotation(data: Partial<Quotation>) {
  return api.post('/quotations', data);
}

/**
 * Updates the status of a quotation.
 */
export function updateQuotationStatus(id: string, status: 'accepted' | 'rejected' | 'on-hold') {
  return api.patch(`/quotations/${id}/status`, { status });
}

/**
 * Adds an item to an existing quotation.
 */
export function addItemToQuotation(quotationId: string, itemData: any) {
  return api.post(`/quotations/${quotationId}/items`, itemData);
}

/**
 * Deletes an item from a quotation.
 */
export function deleteQuotationItem(quotationId: string, itemId: number) {
  return api.delete(`/quotations/${quotationId}/items/${itemId}`);
}


// --- ENQUIRY HELPER FUNCTION ---

/**
 * Fetches all enquiries with the status 'closed'.
 */
export async function getClosedEnquiries() {
    const response = await api.get('/enquiry/closed');
    return response.data.payload;
}

export function deleteQuotation(id: string | number) {
  return api.delete(`/quotations/${id}`);
}

export function updateQuotation(id: string, data: any) {
  return api.patch(`/quotations/${id}`, data);
}

export async function getQuotationItemById(quotationId: string, itemId: string) {
  const response = await api.get(`/quotations/${quotationId}/items/${itemId}`);
  return response.data.payload;
}

export function updateQuotationItem(quotationId: string, itemId: string, data: any) {
  return api.patch(`/quotations/${quotationId}/items/${itemId}`, data);
}

export async function getEnquiryItemById(enquiryId: string, itemId: string) {
  const response = await api.get(`/enquiry/${enquiryId}/items/${itemId}`);
  return response.data.payload;
}

/**
 * Updates an existing enquiry item.
 */
export function updateEnquiryItem(enquiryId: string, itemId: string, data: any) {
  return api.patch(`/enquiry/${enquiryId}/items/${itemId}`, data);
}

export default api;

// CRM Sales Order APIs
export async function getSalesOrders() {
  const response = await api.get("/sales_order");
  return response.data.payload;
}

export async function getSalesOrderById(id: string | number) {
  const response = await api.get(`/sales_order/${id}`);
  return response.data.payload;
}

export async function createSalesOrder(data: any) {
  return api.post("/sales_order", data);
}

export async function updateSalesOrder(id: string | number, data: any) {
  return api.put(`/sales_order/${id}`, data);
}

export async function deleteSalesOrder(id: string | number) {
  return api.delete(`/sales_order/${id}`);
}

export async function closeSalesOrder(id: string | number) {
  return api.post(`/sales_order/${id}/close`);
}

// Closed Order APIs
export async function getClosedOrders() {
  const response = await api.get("/closed_order");
  return response.data.payload;
}

export async function getClosedOrderById(id: string | number) {
  const response = await api.get(`/closed_order/${id}`);
  return response.data.payload;
}

// SC Orders List APIs (Sales Order Items)
export async function getSCOrderItems(salesOrderId: string | number) {
  const response = await api.get(`/sc-orders-list/sales-order/${salesOrderId}`);
  return response.data.payload;
}

export async function getSCOrderItemById(id: string | number) {
  const response = await api.get(`/sc-orders-list/${id}`);
  return response.data.payload;
}

export async function createSCOrderItem(data: any) {
  return api.post("/sc-orders-list", data);
}

export async function updateSCOrderItem(id: string | number, data: any) {
  return api.put(`/sc-orders-list/${id}`, data);
}

export async function deleteSCOrderItem(id: string | number) {
  return api.delete(`/sc-orders-list/${id}`);
}

export async function getAllSCOrderItems() {
  const response = await api.get("/sc-orders-list");
  return response.data.payload;
}

// Invoice API functions
export async function createInvoice(data: any) {
  const response = await api.post("/invoice", data);
  return response.data;
}

export const getInvoices = async (salesClosedOrderId?: number) => {
  try {
    console.log("getInvoices called with salesClosedOrderId:", salesClosedOrderId);
    console.log("Type of salesClosedOrderId:", typeof salesClosedOrderId);
    
    const params = salesClosedOrderId ? `?sales_closed_order_id=${salesClosedOrderId}` : '';
    console.log("API URL params:", params);
    console.log("Full API call:", `/invoice${params}`);
    
    const response = await api.get(`/invoice${params}`);
    console.log("API response status:", response.status);
    console.log("API response data:", response.data);
    
    return response.data.payload;
  } catch (error) {
    console.error("Error fetching invoices:", error);
    throw error;
  }
};

export async function getInvoiceById(id: string) {
  const response = await api.get(`/invoice/${id}`);
  return response.data.payload;
}

// MRP API functions
export async function getAllBomsForMrp() {
  const response = await api.get("/mrp/boms");
  return response.data.payload;
}

export async function getBomProductsForMrp(bomId: string) {
  const response = await api.get(`/mrp/boms/${bomId}/products`);
  return response.data.payload;
}

export async function getProductComponentsWithAvailability(productItemId: number) {
  const response = await api.get(`/mrp/products/${productItemId}/components`);
  return response.data.payload;
}

export async function getComponentBatches(componentId: number, itemId: number) {
  const response = await api.get(`/mrp/components/${componentId}/batches/${itemId}`);
  return response.data.payload;
}

export async function getTotalAvailableQuantity(itemId: number) {
  const response = await api.get(`/mrp/components/${itemId}/available-quantity`);
  return response.data.payload;
}

export async function getBatchAllocationsForComponent(componentId: number) {
  const response = await api.get(`/mrp/components/${componentId}/batch-allocations`);
  return response.data.payload;
}

export async function saveBatchAllocation(data: {
  batch_id?: string;
  bom_product_item_id: number;
  self_batch_no: string;
  allocated_qty: number;
  inventory_id: number;
}) {
  const response = await api.post("/mrp/batch-allocation", data);
  return response.data.payload;
}

export async function deleteBatchAllocation(batchId: string, componentId: number) {
  const response = await api.delete(`/mrp/batch-allocation/${batchId}?componentId=${componentId}`);
  return response.data.payload;
}

export async function getComponentDetails(componentId: number) {
  const response = await api.get(`/mrp/components/${componentId}/details`);
  return response.data.payload;
}

export async function getMrpSummaryReport() {
  const response = await api.get("/mrp/summary-report");
  return response.data.payload;
}

export async function getInventoryShortages() {
  const response = await api.get("/mrp/inventory-shortages");
  return response.data.payload;
}

export async function getBomProductItemWithAllocations(itemId: number) {
  const response = await api.get(`/mrp/components/${itemId}/allocations`);
  return response.data.payload;
}

export async function getAllocationsByBomId(bomId: string) {
  const response = await api.get(`/mrp/boms/${bomId}/allocations`);
  return response.data.payload;
}

export async function checkBomAllocationStatus(bomId: string) {
  const response = await api.get(`/mrp/boms/${bomId}/allocation-status`);
  return response.data.payload;
}

export async function updateInvoice(id: string, data: any) {
  const response = await api.put(`/invoice/${id}`, data);
  return response.data;
}

export async function deleteInvoice(id: string) {
  const response = await api.delete(`/invoice/${id}`);
  return response.data;
}

// Invoice Items API functions
export async function createInvoiceItem(data: any) {
  const response = await api.post("/invoice-items", data);
  return response.data;
}

export async function getInvoiceItems(invoiceId?: number) {
  const params = invoiceId ? { invoice_id: invoiceId } : {};
  const response = await api.get("/invoice-items", { params });
  return response.data.payload;
}

export async function getInvoiceItemById(id: string) {
  const response = await api.get(`/invoice-items/${id}`);
  return response.data.payload;
}

export async function updateInvoiceItem(id: string, data: any) {
  const response = await api.put(`/invoice-items/${id}`, data);
  return response.data;
}

export async function deleteInvoiceItem(id: string) {
  const response = await api.delete(`/invoice-items/${id}`);
  return response.data;
}

// Purchase Order APIs
export async function getAllPurchaseOrders() {
  const response = await api.get("/purchase_order");
  const purchaseOrders = response.data.payload || [];
  // Map po_id to id for frontend compatibility
  return purchaseOrders.map((po: any) => ({
    ...po,
    id: po.po_id // Map po_id to id
  }));
}


export async function getPurchaseOrderById(id: string | number) {
  const response = await api.get(`/purchase_order/${id}`);
  const purchaseOrder = response.data.payload;
  if (purchaseOrder) {
    return {
      ...purchaseOrder,
      id: purchaseOrder.po_id // Map po_id to id
    };
  }
  return purchaseOrder;
}

export async function createPurchaseOrder(data: any) {
  return api.post("/purchase_order", data);
}

export async function updatePurchaseOrder(id: string | number, data: any) {
  return api.put(`/purchase_order/${id}`, data);
}

export async function deletePurchaseOrder(id: string | number) {
  return api.delete(`/purchase_order/${id}`);
}

// Update this function to pass the status correctly
export async function updatePurchaseOrderStatus(id: string | number, status: 'Open' | 'Close') {
  return api.patch(`/purchase_order/${id}/status`, { status });
}

// Purchase Order Items APIs
export async function getPOItems(poId: string | number) {
  const response = await api.get(`/purchase_order/${poId}/items`);
  return response.data.payload;
}

export async function createPOItem(poId: string | number, itemData: any) {
  return api.post(`/purchase_order/${poId}/items`, itemData);
}

export async function updatePOItem(poId: string | number, itemId: string | number, itemData: any) {
  return api.put(`/purchase_order/${poId}/items/${itemId}`, itemData);
}

export async function deletePOItem(poId: string | number, itemId: string | number) {
  return api.delete(`/purchase_order/${poId}/items/${itemId}`);
}

// Purchase Order Utility APIs
export async function getApprovedVendorsForPO() {
  const response = await api.get("/purchase_order/vendors/approved");
  return response.data.payload;
}

export async function getVendorInfoByName(vendorName: string) {
  const response = await api.get(`/purchase_order/vendor-info/${vendorName}`);
  return response.data.payload;
}

export async function getPOTotal(poId: string | number) {
  try {
    // Make sure the URL path matches exactly what's defined in your backend routes
    const response = await api.get(`/purchase_order/${poId}/total`);
    console.log("PO total API response:", response.data);
    return response.data.payload;
  } catch (error) {
    console.error("Error fetching PO total:", error);
    
    // Calculate a fallback total from items as a workaround
    try {
      const items = await getPOItems(poId);
      const calculatedTotal = (items || []).reduce(
        (sum: number, item: { total_per_item: any; }) => sum + (Number(item.total_per_item) || 0),
        0
      );
      console.log("Calculated fallback total:", calculatedTotal);
      return { total: calculatedTotal };
    } catch (innerError) {
      console.error("Error calculating fallback total:", innerError);
      return { total: 0 };
    }
  }
}

// Enhanced Purchase Order function with all related data
export async function getPurchaseOrderWithDetails(poId: string | number) {
  try {
    const [purchaseOrder, items, total] = await Promise.all([
      getPurchaseOrderById(poId),
      getPOItems(poId),
      getPOTotal(poId)
    ]);
    
    return {
      purchaseOrder,
      items: items || [],
      total: total || { total: 0 }
    };
  } catch (error) {
    console.error("Error fetching purchase order details:", error);
    throw error;
  }
}

// Enhanced function to get form data for PO creation/editing
export async function getPurchaseOrderFormData() {
  try {
    const [vendors, items] = await Promise.all([
      getApprovedVendorsForPO(),
      getItems() // Get all items for item selection in PO items
    ]);
    
    return {
      vendors: vendors || [],
      items: items || []
    };
  } catch (error) {
    console.error("Error fetching PO form data:", error);
    throw error;
  }
}

export async function searchItemsPo(term: string) {
  try {
    if (!term || term.trim().length < 2) return [];
    
    const response = await api.get("/purchase_order/search", {
      params: { term }
    });
    
    return response.data.payload || [];
  } catch (error) {
    console.error("Error searching items:", error);
    return [];
  }
}

export async function createPOGRN(data: any) {
  const response = await api.post("/po_grn", data);
  return response.data.payload;
}

// ...existing code...

// BOM API functions
export async function getAllBoms() {
  const response = await api.get('/bom');
  return response.data.payload;
}

export async function getBomById(id: string) {
  const response = await api.get(`/bom/${id}`);
  return response.data.payload;
}

export async function createBom(data: any) {
  const response = await api.post('/bom', data);
  return response.data.payload;
}

export async function updateBom(id: string, data: any) {
  const response = await api.put(`/bom/${id}`, data);
  return response.data.payload;
}

export async function deleteBom(id: string) {
  const response = await api.delete(`/bom/${id}`);
  return response.data.payload;
}

export async function getDetailedBom(id: string) {
  const response = await api.get(`/bom/${id}/detailed`);
  return response.data.payload;
}

// BOM Products API functions
export async function getBomProducts(bomId: string) {
  const response = await api.get(`/bom/products/bom/${bomId}`);
  return response.data.payload;
}

export async function createBomProduct(data: any) {
  const response = await api.post('/bom/products', data);
  return response.data.payload;
}

export async function getBomProductById(id: string) {
  const response = await api.get(`/bom/products/${id}`);
  return response.data.payload;
}

export async function updateBomProduct(id: string, data: any) {
  const response = await api.put(`/bom/products/${id}`, data);
  return response.data.payload;
}

export async function deleteBomProduct(id: string) {
  const response = await api.delete(`/bom/products/${id}`);
  return response.data.payload;
}

// BOM Product Items API functions
export async function getBomProductItems() {
  const response = await api.get('/bom/product-items');
  return response.data.payload;
}

export async function createBomProductItem(data: any) {
  const response = await api.post('/bom/product-items', data);
  return response.data.payload;
}

export async function getBomProductItemById(id: number) {
  const response = await api.get(`/bom/product-items/${id}`);
  return response.data.payload;
}

export async function updateBomProductItem(id: number, data: any) {
  const response = await api.put(`/bom/product-items/${id}`, data);
  return response.data.payload;
}

export async function deleteBomProductItem(id: number) {
  const response = await api.delete(`/bom/product-items/${id}`);
  return response.data.payload;
}

// BOM Search and Utility functions
export async function searchSalesOrders() {
  const response = await api.get('/bom/search/sales-orders');
  return response.data.payload;
}

export async function getSalesOrderItemsForBom(salesOrderId: number) {
  const response = await api.get(`/bom/search/sales-order-items/${salesOrderId}`);
  return response.data.payload;
}

export async function getRawMaterialsForBom() {
  const response = await api.get('/bom/search/raw-materials');
  return response.data.payload;
}

export async function getProductItemsForBom(productId: number) {
  const response = await api.get(`/bom/search/product-items/${productId}`);
  return response.data.payload;
}

export async function checkBomExistsForSalesOrder(salesOrderId: number) {
  const response = await api.get(`/bom/check/sales-order/${salesOrderId}`);
  return response.data.payload.exists;
}

export async function getItemMasterProductsForBom() {
  const response = await api.get('/bom/search/item-master-products');
  return response.data.payload;
}

// Enhanced function to get all data needed for BOM form
export async function getBomFormData() {
  try {
    const [salesOrders, rawMaterials, products] = await Promise.all([
      searchSalesOrders(),
      getRawMaterialsForBom(),
      getItemMasterProductsForBom()
    ]);
    
    return {
      salesOrders: salesOrders || [],
      rawMaterials: rawMaterials || [],
      products: products || []
    };
  } catch (error) {
    console.error("Error fetching BOM form data:", error);
    throw error;
  }
}

// Enhanced function to get BOM with all related data
export async function getBomWithDetails(id: string) {
  try {
    const [bom, bomProducts] = await Promise.all([
      getBomById(id),
      getBomProducts(id)
    ]);
    
    return {
      bom,
      bomProducts: bomProducts || []
    };
  } catch (error) {
    console.error("Error fetching BOM details:", error);
    throw error;
  }
}

export async function getRawMaterialsForProduct(productId: number) {
  const response = await api.get(`/bom/search/raw-materials?productId=${productId}`);
  return response.data.payload;
}

// Add a function to get BOM product items by product ID
export async function getBomProductItemsByProductId(productId: number) {
  const response = await api.get(`/bom/product-items/product/${productId}`);
  return response.data.payload;
}

// BOM Item Parameters API functions
export async function getBomItemParametersByItemId(itemId: number) {
  const response = await api.get(`/bom/item-parameters/item/${itemId}`);
  return response.data.payload;
}

export async function createBomItemParameter(data: any) {
  const response = await api.post('/bom/item-parameters', data);
  return response.data.payload;
}

export async function updateBomItemParameter(id: number, data: any) {
  const response = await api.put(`/bom/item-parameters/${id}`, data);
  return response.data.payload;
}

export async function deleteBomItemParameter(id: number) {
  const response = await api.delete(`/bom/item-parameters/${id}`);
  return response.data.payload;
}

// Function to get all data for a BOM product item (including parameters)
export async function getBomProductItemWithParameters(itemId: number) {
  const response = await api.get(`/bom/product-items/${itemId}/with-parameters`);
  return response.data.payload;
}

// Function to save or update BOM product item with parameters
export async function saveBomProductItemWithParameters(data: any) {
  const response = await api.post('/bom/product-items/with-parameters', data);
  return response.data.payload;
}

export async function getAllBomForProductionPlan() {
  const response = await api.get('/production-plan/boms');
  return response.data.payload;
}

export async function getBomByIdForProductionPlan(bomId: string) {
  const response = await api.get(`/production-plan/boms/${bomId}`);
  return response.data.payload;
}

export async function getBomProductsForProductionPlan(bomId: string) {
  const response = await api.get(`/production-plan/boms/${bomId}/products`);
  return response.data.payload;
}

export async function getProductByBomProductId(bomProductId: string) {
  const response = await api.get(`/production-plan/products/${bomProductId}`);
  return response.data.payload;
}

export async function checkProductHasProductionPlan(bomProductId: string) {
  const response = await api.get(`/production-plan/products/${bomProductId}/has-plan`);
  return response.data.payload.hasPlan;
}

export async function getProductionPlansByBomProductId(bomProductId: string) {
  const response = await api.get(`/production-plan/products/${bomProductId}/plans`);
  return response.data.payload;
}



export async function getProductionPlanById(planId: number) {
  const response = await api.get(`/production-plan/plans/${planId}`);
  return response.data.payload;
}

export async function updateProductionPlan(planId: number, data: any) {
  const response = await api.put(`/production-plan/plans/${planId}`, data);
  return response.data.payload;
}

export async function deleteProductionPlan(planId: number) {
  const response = await api.delete(`/production-plan/plans/${planId}`);
  return response.data.payload;
}

export async function getFullProductionPlan(planId: number) {
  const response = await api.get(`/production-plan/plans/${planId}/full`);
  return response.data.payload;
}

export async function getProductionSteps(planId: number) {
  const response = await api.get(`/production-plan/plans/${planId}/steps`);
  return response.data.payload;
}

export async function getProductionStepsWithCompletion(planId: number) {
  const response = await api.get(`/production-plan/plans/${planId}/steps-completion`);
  return response.data.payload;
}

export async function saveFullProductionPlan(data: any) {
  const response = await api.post('/production-plan/plans/full', data);
  return response.data.payload;
}

export async function getProductionPlanSummary() {
  const response = await api.get('/production-plan/summary');
  return response.data.payload;
}

export async function getRecentProductionPlans() {
  const response = await api.get('/production-plan/recent');
  return response.data.payload;
}

// Add these functions to your api.ts file if they don't already exist:

// Update the createProductionPlan function
export async function createProductionPlan(data: {
  bom_product_id: string;
  plan_name: string;
  production_completed?: 'Yes' | 'No';
}) {
  const response = await api.post('/production-plan/plans', data);
  return response.data.payload; // Return the payload directly, not response.data
}

// Update the createProductionStep function
export async function createProductionStep(data: {
  plan_id: number;
  step_name: string;
  step_order: number;
  inhouse: 'Yes' | 'No';
  parameter_qty: number;
  uom: string;
  step_status?: 'pending' | 'completed';
  inhouse_location_area_operator_name?: string;
  inhouse_start_date?: string;
  inhouse_end_date?: string;
  wo_number?: string;
  mat_dispatch_date?: string;
  contractor_name?: string;
  mat_received_date?: string;
  wo_date?: string;
}) {
  const response = await api.post('/production-plan/steps', data);
  return response.data.payload;
}

// Update the createStepParameter function
export async function createStepParameter(data: {
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: 'step' | 'stage_input' | 'stage_output';
  check_box?: 'Yes' | 'No';
}) {
  const response = await api.post('/production-plan/parameters', data);
  return response.data.payload;
}

// Add a function to check and get existing plans for a product
export async function getOrCreatePlanForProduct(bomProductId: string, planName: string) {
  try {
    // First check if there's an existing plan
    const plans = await getProductionPlansByBomProductId(bomProductId);
    
    if (plans && plans.length > 0) {
      console.log("Found existing plan:", plans[0]);
      return plans[0]; // Return the first existing plan
    }
    
    // If no plan exists, create one
    console.log("No existing plan found, creating new plan");
    const newPlan = await createProductionPlan({
      bom_product_id: bomProductId,
      plan_name: planName,
      production_completed: 'No'
    });
    
    console.log("New plan created:", newPlan);
    return newPlan;
  } catch (error) {
    console.error("Error getting or creating plan:", error);
    throw error;
  }
}
// Fix the deleteProductionStep function to properly return the response data
export async function deleteProductionStep(stepId: number) {
  const response = await api.delete(`/production-plan/steps/${stepId}`);
  return response.data.payload;
}

// Get step by ID
export async function getStepById(stepId: number) {
  const response = await api.get(`/production-plan/steps/${stepId}`);
  return response.data.payload;
}

// Get parameters by step ID
export async function getParametersByStepId(stepId: number) {
  const response = await api.get(`/production-plan/steps/${stepId}/parameters`);
  return response.data.payload;
}

// Production Management API functions
export async function getAllBomsForProductionManagement() {
  const response = await api.get('/production-management/boms');
  return response.data.payload;
}

export async function getBomByIdForProductionManagement(bomId: string) {
  const response = await api.get(`/production-management/boms/${bomId}`);
  return response.data.payload;
}

export async function getBomProductsForProductionManagement(bomId: string) {
  const response = await api.get(`/production-management/boms/${bomId}/products`);
  return response.data.payload;
}

export async function getProductWithPlanByBomProductIdForProductionManagement(bomProductId: string) {
  const response = await api.get(`/production-management/products/${bomProductId}`);
  return response.data.payload;
}

export async function getStepsByProductIdForProductionManagement(bomProductId: string) {
  const response = await api.get(`/production-management/products/${bomProductId}/steps`);
  return response.data.payload;
}

export async function getStepWithDetailsForProductionManagement(stepId: number) {
  const response = await api.get(`/production-management/steps/${stepId}`);
  return response.data.payload;
}

export async function getParametersByStepIdForProductionManagement(stepId: number) {
  const response = await api.get(`/production-management/steps/${stepId}/parameters`);
  return response.data.payload;
}

export async function getDailyLogsByStepIdForProductionManagement(stepId: number) {
  const response = await api.get(`/production-management/steps/${stepId}/logs`);
  return response.data.payload;
}

export async function getStepProgressByDateForProductionManagement(stepId: number) {
  const response = await api.get(`/production-management/steps/${stepId}/progress`);
  return response.data.payload;
}

export async function createDailyLogForProductionManagement(data: {
  step_id: number;
  log_date: string;
  daily_qty: number;
  remarks?: string;
}) {
  const response = await api.post('/production-management/logs', data);
  return response.data.payload;
}

export async function updateDailyLogForProductionManagement(logId: number, data: {
  log_date: string;
  daily_qty: number;
  remarks?: string;
}) {
  const response = await api.put(`/production-management/logs/${logId}`, data);
  return response.data.payload;
}

export async function deleteDailyLogForProductionManagement(logId: number) {
  const response = await api.delete(`/production-management/logs/${logId}`);
  return response.data.payload;
}

export async function updateParameterActualValueForProductionManagement(parameterId: number, actual_value: string) {
  const response = await api.put(`/production-management/parameters/${parameterId}/actual-value`, { actual_value });
  return response.data.payload;
}

export async function updateParameterCheckboxForProductionManagement(parameterId: number, check_box: 'Yes' | 'No') {
  const response = await api.put(`/production-management/parameters/${parameterId}/check-box`, { check_box });
  return response.data.payload;
}

export async function getUncompletedStepsForProductionManagement() {
  const response = await api.get('/production-management/uncompleted-steps');
  return response.data.payload;
}

export async function getProductionSummaryForProductionManagement() {
  const response = await api.get('/production-management/summary');
  return response.data.payload;
}

export async function getRecentDailyLogsForProductionManagement() {
  const response = await api.get('/production-management/recent-logs');
  return response.data.payload;
}

// Function to update production plan status
export async function updateProductionPlanStatusForManagement(planId: number, productionCompleted: 'Yes' | 'No') {
  const response = await api.put(`/production-plan/${planId}`, { production_completed: productionCompleted });
  return response.data.payload;
}

// Add these functions to the existing API file

// Check if all steps for a plan are completed
export async function checkAllStepsCompletedForProductionManagement(planId: number) {
  const response = await api.get(`/production-management/plans/${planId}/completion-status`);
  return response.data.payload;
}

// Get product details for inventory addition
export async function getProductDetailsForInventoryFromPlan(planId: number) {
  const response = await api.get(`/production-management/plans/${planId}/product-details`);
  return response.data.payload;
}

// Mark plan as inventory added
export async function markPlanInventoryAdded(planId: number) {
  const response = await api.post(`/production-management/plans/${planId}/mark-inventory-added`);
  return response.data.payload;
}

// Get production plan with completion status
export async function getProductionPlanWithStatus(planId: number) {
  const response = await api.get(`/production-management/plans/${planId}/with-status`);
  return response.data.payload;
}

// Define the mapping of item types to inventory form URLs
export function getInventoryFormUrlByItemType(itemTypeId: number, prefilledData?: any): string {
  const itemTypeToUrl: Record<number, string> = {
    5: '/inventory-stock/finished-goods/inward-ar/add',     // Finished Goods
    8: '/inventory-stock/packed-goods/inward-ar/add',       // Packed Goods
    2: '/inventory-stock/standard-goods/inward-ar/add',     // Standard Goods
    3: '/inventory-stock/internal-consumables/inward-ar/add', // Internal Consumables
    4: '/inventory-stock/sub-assembly-goods/inward-ar/add', // Sub Assembly
    6: '/inventory-stock/semi-furnished-goods/inward-ar/add' // Semi-Furnished Goods
  };
  
  // Construct URL with query parameters if prefilledData is provided
  const baseUrl = itemTypeToUrl[itemTypeId] || '/inventory-stock';
  if (!prefilledData) return baseUrl;
  
  // Add query parameters for prefilling the form
  const queryParams = new URLSearchParams();
  for (const key in prefilledData) {
    queryParams.append(key, prefilledData[key]);
  }
  
  return `${baseUrl}?${queryParams.toString()}`;
}

/**
 * Fetch all items for a workorder
 * @param workorderId Workorder ID
 */
export async function getWorkorderItems(workorderId: string | number) {
  const response = await api.get(`/workorder/${workorderId}/items`);
  return response.data.payload;
}

/**
 * Create a new workorder item
 */
export async function createWorkorderItem(workorderId: string | number, data: any) {
  const response = await api.post(`/workorder/${workorderId}/items`, data);
  return response.data.payload;
}

/**
 * Update a workorder item
 */
export async function updateWorkorderItem(workorderId: string | number, itemId: string | number, data: any) {
  const response = await api.put(`/workorder/${workorderId}/items/${itemId}`, data);
  return response.data.payload;
}

/**
 * Delete a workorder item
 */
export async function deleteWorkorderItem(itemId: string | number) {
  const response = await api.delete(`/workorder/items/${itemId}`);
  return response.data.payload;
}

/**
 * Get Work Order GRN
 */
export async function getWorkorderGRN(workorderId: string | number) {
  const response = await api.get(`/workorder/${workorderId}/grn`);
  return response.data.payload;
}

/**
 * Close Work Order and create GRN
 */
export async function closeWorkorder(id: string | number, grnData: any) {
  const response = await api.post(`/workorder/${id}/close`, grnData);
  return response.data.payload;
}

/**
 * Reopen Work Order
 */
export async function reopenWorkorder(id: string | number) {
  const response = await api.post(`/workorder/${id}/reopen`);
  return response.data.payload;
}

// Add new function to update just the GST rate
export async function updateQuotationGst(id: string, gst: number) {
    const response = await api.patch(`/quotations/${id}/gst`, { gst });
    return response.data.payload;
}

// Add new function to update just the GST rate
export async function updateSalesOrderGst(id: string, gst: number) {
  const response = await api.patch(`/sales-order/${id}/gst`, { gst });
  return response.data;
}

// Add new function to recalculate the total
export async function recalculateSalesOrderTotal(id: string) {
  const response = await api.post(`/sales-order/${id}/recalculate-total`);
  return response.data;
}

// Add function to update E-way number
export async function updateInvoiceEwayNo(id: string, ewayNo: string) {
  const response = await api.patch(`/invoice/${id}/eway`, { eway_no: ewayNo });
  return response.data.payload;
}

// Add function to recalculate invoice total
export async function recalculateInvoiceTotal(id: string) {
  const response = await api.post(`/invoice/${id}/recalculate-total`);
  return response.data.payload;
}

// Add function to update just the GST rate
export async function updatePurchaseOrderGst(id: string | number, gst: number) {
  const response = await api.patch(`/purchase-order/${id}/gst`, { gst });
  return response.data.payload;
}

// Add these functions to your api.ts file

// Get all item master items for search
export async function getItemMasterItemsForSearch() {
  const response = await api.get("/production-plan/item-master");
  return response.data.payload;
}

// Create a step item
export async function createStepItem(data: {
  step_id: number;
  item_name: string;
  item_type: 'stage_input' | 'stage_output';
}) {
  const response = await api.post("/production-plan/step-items", data);
  return response.data.payload;
}

// Get all items for a step
export async function getStepItems(stepId: number) {
  const response = await api.get(`/production-plan/steps/${stepId}/items`);
  return response.data.payload;
}

// Delete a step item
export async function deleteStepItem(itemId: number) {
  const response = await api.delete(`/production-plan/step-items/${itemId}`);
  return response.data.payload;
}

export async function deleteWorkorder(id: string | number) {
  const response = await api.delete(`/workorder/${id}`);
  return response.data.data;
}

/**
 * Get all contractors for work orders
 */
export async function getWorkorderContractors() {
  const response = await api.get('/workorder/contractors');
  return response.data.payload;
}
/**
 * Create new work order
 */
export async function createWorkorder(data: any) {
  const response = await api.post('/workorder', data);
  return response.data.payload;
}

/**
/**
 * Get available work order numbers from production plan steps
 */
export async function getAvailableWorkorderNumbers() {
  const response = await api.get('/workorder/available-wo-numbers');
  return response.data.payload;
}
/**
 * Get step information by work order number
 */
export async function getStepByWorkorderNumber(woNumber: string) {
  const response = await api.get(`/workorder/steps/by-wo-number/${woNumber}`);
  return response.data.payload;
}

export async function getAllWorkOrders() {
  const response = await api.get('/workorder');
  // Make sure we're accessing the right property
  console.log("Work orders API response:", response.data);
  // Your backend response format is likely { success, message, payload }
  return response.data.payload; 
}

export async function getWorkorderById(id: string | number) {
  const response = await api.get(`/workorder/${id}`);
  return response.data.payload;
}

/**
 * Update a workorder by its ID
 */
export async function updateWorkorder(id: string | number, data: any) {
  const response = await api.patch(`/workorder/${id}`, data);
  return response.data.payload;
}

// Add these to your /home/sanket/Sanket/internship/Inew Tech/runestone/frontend/src/lib/api.ts file


/**
 * Get services for a workorder
 */
export async function getServicesByWorkOrderNumber(woNumber: string) {
  if (!woNumber) return null;
  const response = await api.get(`/workorder/services/by-wo-number/${woNumber}`);
  return response.data.payload;
}

// Add these functions to /home/sanket/Sanket/internship/Inew Tech/runestone/frontend/src/lib/api.ts if they don't already exist

/**
 * Create a GRN for a workorder with multiple items
 */
export async function createWorkorderGRN(data: {
  wo_id: number;
  wo_number: string;
  grn_number?: string;
  grn_date: string;
  remarks?: string | null;
  status: 'Accepted' | 'Rejected';
  items: Array<{
    item_name: string;
    ordered_qty: number;
    received_qty: number;
    accepted_qty: number;
  }>
}) {
  const response = await api.post('/workorder/grn', data);
  return response.data.payload;
}

/**
 * Update an existing GRN with items
 */
export async function updateGrn(id: string, data: {
  grn_date?: string;
  remarks?: string | null;
  status?: 'Accepted' | 'Rejected';
  items?: Array<{
    item_id?: number;
    item_name: string;
    ordered_qty: number;
    received_qty: number;
    accepted_qty: number;
  }>
}) {
  const response = await api.patch(`/workorder/grn/${id}`, data);
  return response.data.payload;
}

/**
 * Fetch workorder details including step info, services, and GRNs
 */
export async function getWorkorderWithDetails(id: string | number) {
  const response = await api.get(`/workorder/details/${id}`);
  return response.data.payload;
}

// Add these to your /home/sanket/Sanket/internship/Inew Tech/runestone/frontend/src/lib/api.ts file

/**
 * Get service by ID
 */
export async function getServiceById(serviceId: string | number) {
  const response = await api.get(`/workorder/services/${serviceId}`);
  return response.data.payload;
}

/**
 * Create a new service for a work order
 */
export async function createService(data: {
  service_code: string;
  service_name: string;
  qty: number;
  unit_price: number;
  wo_number: string;
}) {
  const response = await api.post('/workorder/services', data);
  return response.data.payload;
}

/**
 * Update an existing service
 */
export async function updateService(serviceId: string | number, data: {
  service_code?: string;
  service_name?: string;
  qty?: number;
  unit_price?: number;
}) {
  const response = await api.patch(`/workorder/services/${serviceId}`, data);
  return response.data.payload;
}

/**
 * Reopen Work Order
 */
export async function deleteService(serviceId: string | number) {
  const response = await api.delete(`/workorder/services/${serviceId}`);
  return response.data.payload;
}

// Add these functions to your existing api.ts file

// Quality Master
export async function getAllQualityMaster() {
  const response = await api.get('/quality/master');
  return response.data.payload;
}

export async function getQualityMasterById(id: string | number) {
  const response = await api.get(`/quality/master/${id}`);
  return response.data.payload;
}

export async function createQualityMaster(data: any) {
  const response = await api.post('/quality/master', data);
  return response.data.payload;
}

export async function updateQualityMaster(id: string | number, data: {
  parameters: Array<{
    id?: number; // Optional for existing parameters
    parameter: string;
    value: string | null;
  }>;
}) {
  const response = await api.put(`/quality/master/${id}`, data);
  return response.data.payload;
}

export async function deleteQualityMaster(id: string | number) {
  const response = await api.delete(`/quality/master/${id}`);
  return response.data.payload;
}

export async function deleteQualityParameter(qualityId: string | number, parameterId: string | number) {
  const response = await api.delete(`/quality/master/${qualityId}/parameter/${parameterId}`);
  return response.data.payload;
}

export async function searchItemMaster(term: string) {
  const response = await api.get(`/quality/master/search/items?term=${encodeURIComponent(term)}`);
  return response.data.payload;
}

export async function getSalesOrdersWithCompletedItems() {
  const response = await api.get('/quality/reports/sales-orders');
  return response.data.payload;
}

export async function getCompletedItemsBySalesOrder(salesOrderId: string | number) {
  // Ensure salesOrderId is properly passed in the URL
  const response = await api.get(`/quality/reports/sales-orders/${salesOrderId}/items`);
  return response.data.payload;
}

export async function updateQualityReport(qualityId: string | number, parameters: Array<{
  id?: number;
  parameter?: string;
  value?: string | null;
  actual_value: string | null;
  chk_box: 'Yes' | 'No';
}>) {
  console.log('Sending update to API:', { qualityId, parameters });
  const response = await api.put(`/quality/reports/${qualityId}`, { parameters });
  return response.data.payload;
}

// GRN APIs
export async function getAllGRNs() {
  const response = await api.get("/grn");
  return response.data.payload;
}

export async function getGRNById(id: string | number) {
  const response = await api.get(`/grn/${id}`);
  return response.data.payload;
}

export async function createGRN(data: any) {
  const response = await api.post("/grn", data);
  return response.data.payload;
}

export async function updateGRN(id: string | number, data: any) {
  const response = await api.put(`/grn/${id}`, data);
  return response.data.payload;
}

export async function deleteGRN(id: string | number) {
  const response = await api.delete(`/grn/${id}`);
  return response.data.payload;
}

export async function getGRNByInventoryId(inventoryId: string | number) {
  const response = await api.get(`/grn/inventory/${inventoryId}`);
  return response.data.payload;
}

export async function getPreviouslyUsedPOItems(purchaseOrderId: string | number, itemTypeId: number) {
  const response = await api.get(`/inventory/used-po-items`, { 
    params: { 
      purchase_order_id: purchaseOrderId, 
      item_type_id: itemTypeId 
    } 
  });
  return response.data.payload;
}

export async function getInventoryById(id: string | number, itemTypeId: number = 1) {
  const response = await api.get(`/inventory/${id}?item_type_id=${itemTypeId}`);
  return response.data.payload;
}

// Visitor Records APIs
export async function createVisitorRecord(data: any) {
  const response = await api.post("/visitor-records", data);
  return response.data.data;
}

export async function getAllVisitorRecords() {
  const response = await api.get("/visitor-records");
  return response.data.data;
}

export async function getVisitorRecordById(id: string | number) {
  const response = await api.get(`/visitor-records/${id}`);
  return response.data.data;
}

export async function getVisitorRecordByVisitorId(visitorId: string) {
  const response = await api.get(`/visitor-records/visitor-id/${visitorId}`);
  return response.data.data;
}

export async function updateVisitorRecord(id: string | number, data: any) {
  const response = await api.put(`/visitor-records/${id}`, data);
  return response.data.data;
}

export async function deleteVisitorRecord(id: string | number) {
  const response = await api.delete(`/visitor-records/${id}`);
  return response.data.data;
}

export async function getVisitorRecordsByStatus(status: string) {
  const response = await api.get(`/visitor-records/status/${status}`);
  return response.data.data;
}

export async function getVisitorRecordsByType(type: string) {
  const response = await api.get(`/visitor-records/type/${type}`);
  return response.data.data;
}

export async function getActiveVisitors() {
  const response = await api.get("/visitor-records/active/all");
  return response.data.data;
}

export async function getVisitorRecordsByDateRange(startDate: string, endDate: string) {
  const response = await api.get(`/visitor-records/date-range?startDate=${startDate}&endDate=${endDate}`);
  return response.data.data;
}

export async function searchVisitorRecords(searchTerm: string) {
  const response = await api.get(`/visitor-records/search?q=${searchTerm}`);
  return response.data.data;
}

// Gate Entry Registry APIs
export async function createGateEntry(data: any) {
  const response = await api.post("/gate-entry-registry", data);
  return response.data.payload;
}

export async function getAllGateEntries() {
  const response = await api.get("/gate-entry-registry");
  return response.data.payload;
}

export async function getGateEntryById(id: string | number) {
  const response = await api.get(`/gate-entry-registry/${id}`);
  return response.data.payload;
}

export async function updateGateEntry(id: string | number, data: any) {
  const response = await api.put(`/gate-entry-registry/${id}`, data);
  return response.data.payload;
}

export async function deleteGateEntry(id: string | number) {
  const response = await api.delete(`/gate-entry-registry/${id}`);
  return response.data.payload;
}

export async function getGateEntriesByStatus(status: string) {
  const response = await api.get(`/gate-entry-registry/status/${status}`);
  return response.data.payload;
}

export async function getGateEntriesByEntryType(entryType: string) {
  const response = await api.get(`/gate-entry-registry/entry-type/${entryType}`);
  return response.data.payload;
}

export async function searchGateEntries(searchTerm: string) {
  const response = await api.get(`/gate-entry-registry/search?q=${searchTerm}`);
  return response.data.payload;
}

// Material Gate Pass APIs
export async function createMaterialGatePass(data: any) {
  const response = await api.post("/material-gate-pass", data);
  return response.data.payload;
}

export async function getAllMaterialGatePasses() {
  const response = await api.get("/material-gate-pass");
  return response.data.payload;
}

export async function getMaterialGatePassById(id: string | number) {
  const response = await api.get(`/material-gate-pass/${id}`);
  return response.data.payload;
}

export async function updateMaterialGatePass(id: string | number, data: any) {
  const response = await api.put(`/material-gate-pass/${id}`, data);
  return response.data.payload;
}

export async function deleteMaterialGatePass(id: string | number) {
  const response = await api.delete(`/material-gate-pass/${id}`);
  return response.data.payload;
}

export async function getMaterialGatePassesByStatus(status: string) {
  const response = await api.get(`/material-gate-pass/status/${status}`);
  return response.data.payload;
}

export async function getMaterialGatePassesByPassType(passType: string) {
  const response = await api.get(`/material-gate-pass/pass-type/${passType}`);
  return response.data.payload;
}

export async function searchMaterialGatePasses(searchTerm: string) {
  const response = await api.get(`/material-gate-pass/search?q=${searchTerm}`);
  return response.data.payload;
}

// Machine Maintenance APIs
export async function getAllMachineMaintenance() {
  const response = await api.get("/machine-maintenance");
  return response.data.payload;
}

export async function getMachineMaintenanceById(id: string | number) {
  const response = await api.get(`/machine-maintenance/${id}`);
  return response.data.payload;
}

export async function getMachineMaintenanceByMachineId(machineId: string) {
  const response = await api.get(`/machine-maintenance/machine/${machineId}`);
  return response.data.payload;
}

export async function createMachineMaintenance(data: any) {
  const response = await api.post("/machine-maintenance", data);
  return response.data.payload;
}

export async function updateMachineMaintenance(id: string | number, data: any) {
  const response = await api.put(`/machine-maintenance/${id}`, data);
  return response.data.payload;
}

export async function deleteMachineMaintenance(id: string | number) {
  const response = await api.delete(`/machine-maintenance/${id}`);
  return response.data.payload;
}

export async function deleteMachineMaintenanceByMachineId(machineId: string) {
  const response = await api.delete(`/machine-maintenance/machine/${machineId}`);
  return response.data;
}

export async function getUniqueMachines() {
  const response = await api.get("/machine-maintenance/machines");
  return response.data.payload;
}

export async function getMaintenanceSchedules(machineId: string) {
  const response = await api.get(`/machine-maintenance/machine/${machineId}/schedules`);
  return response.data.payload;
}

export async function getMaintenanceLogs(machineId: string) {
  const response = await api.get(`/machine-maintenance/machine/${machineId}/logs`);
  return response.data.payload;
}

export async function getOverdueMaintenance() {
  const response = await api.get("/machine-maintenance/overdue");
  return response.data.payload;
}

export async function getUpcomingMaintenance() {
  const response = await api.get("/machine-maintenance/upcoming");
  return response.data.payload;
}

export async function createMachine(data: any) {
  const response = await api.post("/machine-maintenance/machine", data);
  return response.data.payload;
}

export async function createMaintenanceSchedule(data: any) {
  const response = await api.post("/machine-maintenance/schedule", data);
  return response.data.payload;
}

export async function createMaintenanceLog(data: any) {
  const response = await api.post("/machine-maintenance/log", data);
  return response.data.payload;
}

export async function deleteMaintenanceSchedule(recordId: string | number, scheduleId: string) {
  const response = await api.delete(`/machine-maintenance/schedule/${recordId}/${scheduleId}`);
  return response.data;
}

export async function deleteMaintenanceLog(recordId: string | number, logId: string) {
  const response = await api.delete(`/machine-maintenance/log/${recordId}/${logId}`);
  return response.data;
}

// Purchase Order Item Usage APIs
export async function getAvailablePOItems(poId: string | number) {
  const response = await api.get(`/purchase_order/${poId}/items/available`);
  return response.data.payload;
}

export async function updatePOItemUsage(poId: string | number, itemId: string | number, usedQuantity: number) {
  const response = await api.put(`/purchase_order/${poId}/items/${itemId}/usage`, { usedQuantity });
  return response.data.payload;
}

export async function getPOItemUsageStatus(poId: string | number) {
  const response = await api.get(`/purchase_order/${poId}/items/usage-status`);
  return response.data.payload;
}

// HRMS Employee APIs
export async function getEmployees() {
  const response = await api.get("/employees");
  return response.data.payload;
}

export async function getEmployeeById(id: string | number) {
  const response = await api.get(`/employees/${id}`);
  return response.data.payload;
}

export async function createEmployee(data: any) {
  const response = await api.post("/employees", data);
  return response.data.payload;
}

export async function updateEmployee(id: string | number, data: any) {
  const response = await api.put(`/employees/${id}`, data);
  return response.data;
}

export async function deleteEmployee(id: string | number) {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
}

// HRMS Performance Review APIs
export async function getPerformanceReviews() {
  const response = await api.get("/performance-reviews");
  return response.data.payload;
}

export async function getPerformanceReviewById(id: string | number) {
  const response = await api.get(`/performance-reviews/${id}`);
  return response.data.payload;
}

export async function createPerformanceReview(data: any) {
  const response = await api.post("/performance-reviews", data);
  return response.data;
}

export async function updatePerformanceReview(id: string | number, data: any) {
  const response = await api.put(`/performance-reviews/${id}`, data);
  return response.data;
}

export async function deletePerformanceReview(id: string | number) {
  const response = await api.delete(`/performance-reviews/${id}`);
  return response.data;
}

// HRMS Attendance APIs - Daily
export async function getDailyAttendances(params?: { date?: string }) {
  const response = await api.get("/attendance/daily", { params });
  return response.data.payload;
}

export async function getDailyAttendanceById(id: string | number) {
  const response = await api.get(`/attendance/daily/${id}`);
  return response.data.payload;
}

export async function createDailyAttendance(data: any) {
  const response = await api.post("/attendance/daily", data);
  return response.data;
}

export async function updateDailyAttendance(id: string | number, data: any) {
  const response = await api.put(`/attendance/daily/${id}`, data);
  return response.data;
}

export async function deleteDailyAttendance(id: string | number) {
  const response = await api.delete(`/attendance/daily/${id}`);
  return response.data;
}

// HRMS Attendance APIs - Monthly
export async function getMonthlyAttendances(params?: { month_year?: string }) {
  const response = await api.get("/attendance/monthly", { params });
  return response.data.payload;
}

export async function getMonthlyAttendanceById(id: string | number) {
  const response = await api.get(`/attendance/monthly/${id}`);
  return response.data.payload;
}

export async function createMonthlyAttendance(data: any) {
  const response = await api.post("/attendance/monthly", data);
  return response.data;
}

export async function updateMonthlyAttendance(id: string | number, data: any) {
  console.log("Updating monthly attendance with:", data);
  console.log("presentPercentage value:", data.presentPercentage);
  const response = await api.put(`/attendance/monthly/${id}`, data);
  return response.data;
}

export async function deleteMonthlyAttendance(id: string | number) {
  const response = await api.delete(`/attendance/monthly/${id}`);
  return response.data;
}

/**
 * Get payment summary for an invoice
 */
export async function getInvoicePaymentSummary(invoiceId: number) {
  const response = await api.get(`/invoice-payments/${invoiceId}/payments/summary`);
  return response.data.payload;
}

/**
 * Get overdue invoices
 */
export async function getOverdueInvoices() {
  const response = await api.get('/invoice-payments/overdue');
  return response.data.payload;
}

/**
 * Update an existing payment
 */
export async function updateInvoicePayment(id: string | number, data: any) {
  try {
    const response = await api.put(`/invoice_payments/payments/${id}`, data);
    return response.data.payload;
  } catch (error) {
    console.error("Error updating invoice payment:", error);
    throw error;
  }
}

/**
 * Delete a payment
 */
export async function deleteInvoicePayment(id: string | number) {
  try {
    const response = await api.delete(`/invoice_payments/payments/${id}`);
    return response.data.payload;
  } catch (error) {
    console.error("Error deleting invoice payment:", error);
    throw error;
  }
}

export async function createInvoicePayment(data: {
  invoice_id: number;
  payment_received: number;
  received_date: string;
  payment_method?: string;
  transaction_id?: string | null;
}) {
  try {
    console.log("Creating payment with data:", data);
    // Fix: Use /invoice_payments/payments (with underscore) instead of /invoice-payments/payments (with dash)
    const response = await api.post('/invoice_payments/payments', data);
    console.log("Payment created response:", response.data);
    return response.data.payload;
  } catch (error) {
    console.error("Error creating invoice payment:", error);
    throw error;
  }
}

export async function getInvoicePayments(invoiceId: number) {
  try {
    console.log(`Fetching payments for invoice ${invoiceId}`);
    // Make sure we're using the correct URL format with the base URL
    const response = await api.get(`/invoice_payments/${invoiceId}/payments`);
    console.log('Payments response:', response);
    return response.data.payload || [];
  } catch (error) {
    console.error("Error fetching invoice payments:", error);
    throw error;
  }
}

export async function getInvoiceWithPaymentsById(id: string) {
  try {
    console.log(`Fetching invoice with payments, ID: ${id}`);
    const response = await api.get(`/invoice_payments/${id}`);
    console.log("Invoice with payments response:", response.data);
    return response.data.payload;
  } catch (error) {
    console.error("Error fetching invoice with payments:", error);
    throw error;
  }
}

export async function getInstallationSalesOrders() {
  const response = await api.get('/installation/sales-orders');
  return response.data.payload || response.data;
}

export async function getInstallationItemsBySalesOrder(salesOrderId: number) {
  const response = await api.get(`/installation/sales-orders/${salesOrderId}/items`);
  return response.data.payload || response.data;
}

export async function updateInstallationStatus(installationId: number, status: string) {
  const response = await api.put(`/installation/${installationId}/status`, { status });
  return response.data;
}

export async function getInstallationSteps(installationId: number) {
  const response = await api.get(`/installation/${installationId}/steps`);
  return response.data.payload || response.data;
}

export async function addInstallationStep(installationId: number, parameter: string) {
  const response = await api.post(`/installation/${installationId}/steps`, { parameter });
  return response.data;
}

export async function updateInstallationStepStatus(
  installationId: number, 
  stepId: number, 
  status: 'Yes' | 'No'
) {
  const response = await api.put(
    `/installation/${installationId}/steps/${stepId}/status`, 
    { status }
  );
  return response.data;
}

// Add after existing MRP functions:

export async function lockProductAllocations(productItemId: number) {
  const response = await api.post(`/mrp/products/${productItemId}/lock`);
  return response.data.payload || response.data;
}

export async function checkProductLockStatus(productItemId: number) {
  const response = await api.get(`/mrp/products/${productItemId}/lock-status`);
  return response.data.payload || response.data;
}

export async function updateBatchAllocationQty(batchId: string, componentId: number, allocatedQty: number) {
  const response = await api.put(`/mrp/batch-allocation/${batchId}`, {
    componentId,
    allocatedQty
  });
  return response.data.payload || response.data;
}

export async function deleteSpecificBatchAllocation(batchId: string, componentId: number) {
  const response = await api.delete(`/mrp/batch-allocation/${batchId}/specific`, {
    params: { componentId }
  });
  return response.data.payload || response.data;
}



// HRMS Leave APIs
export async function getLeaves(params?: { status?: 'Pending' | 'Approved' | 'Rejected'; employeeName?: string; from?: string; to?: string }) {
  const response = await api.get("/leaves", { params });
  return response.data.payload;
}

export async function getLeaveById(id: string) {
  const response = await api.get(`/leaves/${id}`);
  return response.data.payload;
}

export async function createLeave(data: any) {
  // expects snake_case payload per backend
  const response = await api.post("/leaves", data);
  return response.data.payload;
}

export async function updateLeave(id: string, data: any) {
  const response = await api.put(`/leaves/${id}`, data);
  return response.data.payload;
}

export async function deleteLeave(id: string) {
  const response = await api.delete(`/leaves/${id}`);
  return response.data.payload;
}

export async function updateLeaveStatus(id: string, status: 'Pending' | 'Approved' | 'Rejected') {
  const response = await api.patch(`/leaves/${id}/status`, { status });
  return response.data.payload;
}

// HRMS Payroll APIs
export async function getPayrollEmployees(params?: { month_year?: string; employee_id?: string }) {
  const response = await api.get("/payroll/employees", { params });
  return response.data.payload;
}

export async function getPayrollEmployeeById(id: string) {
  const response = await api.get(`/payroll/employees/${id}`);
  return response.data.payload;
}

export async function createPayrollEmployee(data: any) {
  const response = await api.post("/payroll/employees", data);
  return response.data.payload;
}

export async function updatePayrollEmployee(id: string, data: any) {
  const response = await api.put(`/payroll/employees/${id}`, data);
  return response.data.payload;
}

export async function deletePayrollEmployee(id: string) {
  const response = await api.delete(`/payroll/employees/${id}`);
  return response.data.payload;
}

export async function getPayrollLabour(params?: { month_year?: string; employee_id?: string }) {
  const response = await api.get("/payroll/labour", { params });
  return response.data.payload;
}

export async function getPayrollLabourById(id: string) {
  const response = await api.get(`/payroll/labour/${id}`);
  return response.data.payload;
}

export async function createPayrollLabour(data: any) {
  const response = await api.post("/payroll/labour", data);
  return response.data.payload;
}

export async function updatePayrollLabour(id: string, data: any) {
  const response = await api.put(`/payroll/labour/${id}`, data);
  return response.data.payload;
}

export async function deletePayrollLabour(id: string) {
  const response = await api.delete(`/payroll/labour/${id}`);
  return response.data.payload;
}

export async function getPayDetails() {
  const response = await api.get("/payroll/pay-details");
  return response.data.payload;
}

export async function getPayDetailsByEmployeeId(employeeId: string) {
  const response = await api.get(`/payroll/pay-details/employee/${employeeId}`);
  return response.data.payload;
}

export async function getPayDetailsById(id: string) {
  const response = await api.get(`/payroll/pay-details/${id}`);
  return response.data.payload;
}

export async function createOrUpdatePayDetails(data: any) {
  const response = await api.post("/payroll/pay-details", data);
  return response.data.payload;
}

export async function updatePayDetails(id: string, data: any) {
  const response = await api.put(`/payroll/pay-details/${id}`, data);
  return response.data.payload;
}

export async function getAdvanceLedger(params?: { employee_id?: string }) {
  const response = await api.get("/payroll/advance-ledger", { params });
  return response.data.payload;
}

export async function getAdvanceLedgerById(id: string) {
  const response = await api.get(`/payroll/advance-ledger/${id}`);
  return response.data.payload;
}

export async function createAdvanceLedger(data: any) {
  const response = await api.post("/payroll/advance-ledger", data);
  return response.data.payload;
}

export async function updateAdvanceLedger(id: string, data: any) {
  const response = await api.put(`/payroll/advance-ledger/${id}`, data);
  return response.data.payload;
}

export async function deleteAdvanceLedger(id: string) {
  const response = await api.delete(`/payroll/advance-ledger/${id}`);
  return response.data.payload;
}

export async function getPayslips(params?: { month_year?: string; employee_id?: string; type?: string }) {
  const response = await api.get("/payroll/payslips", { params });
  return response.data.payload;
}

export async function getPayslipById(id: string) {
  const response = await api.get(`/payroll/payslips/${id}`);
  return response.data.payload;
}

export async function createPayslip(data: any) {
  const response = await api.post("/payroll/payslips", data);
  return response.data.payload;
}

export async function updatePayslip(id: string, data: any) {
  const response = await api.put(`/payroll/payslips/${id}`, data);
  return response.data.payload;
}

// ...existing code...

// Activity Management APIs
export async function getAllStepsWithActivities() {
  const response = await api.get("/activity/steps/with-activities");
  return response.data.payload;
}

export async function getStepWithActivities(stepName: string) {
  const response = await api.get(`/activity/steps/${stepName}`);
  return response.data.payload;
}

export async function createStepWithActivities(data: {
  step_name: string;
  activities: { activity_name: string }[];
}) {
  const response = await api.post("/activity/steps", data);
  return response.data;
}

export async function deleteStep(stepName: string) {
  const response = await api.delete(`/activity/steps/${stepName}`);
  return response.data;
}

export async function getActivityById(activityNumber: number) {
  const response = await api.get(`/activity/activities/${activityNumber}`);
  return response.data.payload;
}

export async function updateActivity(activityNumber: number, data: {
  activity_name: string;
  step_name: string;
}) {
  const response = await api.put(`/activity/activities/${activityNumber}`, data);
  return response.data;
}

export async function deleteActivity(activityNumber: number) {
  const response = await api.delete(`/activity/activities/${activityNumber}`);
  return response.data;
}
export async function getAllStepsForProductionForm() {
  const response = await api.get("/activity/steps");
  return response.data.payload;
}

export async function getActivitiesByStepForProductionForm(stepName: string) {
  const response = await api.get(`/activity/steps/${encodeURIComponent(stepName)}/activities`);
  return response.data.payload;
}

export async function pushItemToQuality(data: {
  product_name: string;
  hsn_code: string;
}) {
  const response = await api.post("/sales_order/pushtoquality", data);
  return response.data;
}

// Push sales order item to installation
export async function pushItemToInstallation(data: {
  product_name: string;
  hsn_code: string;
}) {
  const response = await api.post("/sales_order/pushtoinstallation", data);
  return response.data;
}