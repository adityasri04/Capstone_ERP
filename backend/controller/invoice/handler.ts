import { Request, Response } from "express";
import { createInvoiceService, getInvoicesService, getInvoiceByIdService, updateInvoiceService, deleteInvoiceService, updateInvoiceEwayNoService, recalculateInvoiceTotalService } from "./service";

export const createInvoice = async (req: Request, res: Response) => {
  try {
    const result = await createInvoiceService(req.body);
    res.status(201).json({
      status: "success",
      message: "Invoice created successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to create invoice"
    });
  }
};

export const getInvoices = async (req: Request, res: Response) => {
  try {
    const salesClosedOrderId = req.query.sales_closed_order_id ? Number(req.query.sales_closed_order_id) : undefined;
    console.log("Getting invoices with sales closed order ID:", salesClosedOrderId);
    
    const invoices = await getInvoicesService(salesClosedOrderId);
    res.status(200).json({
      status: "success",
      message: "Invoices retrieved successfully",
      payload: invoices
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to retrieve invoices"
    });
  }
};

export const getInvoiceById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await getInvoiceByIdService(parseInt(id));
    res.status(200).json({
      status: "success",
      message: "Invoice retrieved successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to retrieve invoice"
    });
  }
};

export const updateInvoice = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await updateInvoiceService(parseInt(id), req.body);
    res.status(200).json({
      status: "success",
      message: "Invoice updated successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to update invoice"
    });
  }
};

export const deleteInvoice = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteInvoiceService(parseInt(id));
    res.status(200).json({
      status: "success",
      message: "Invoice deleted successfully"
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to delete invoice"
    });
  }
};

// Add new handler for E-way number update
export const updateInvoiceEwayNo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { eway_no } = req.body;
    
    if (!eway_no || typeof eway_no !== 'string') {
      return res.status(400).json({
        status: "error",
        message: "E-way number is required and must be a string"
      });
    }
    
    const result = await updateInvoiceEwayNoService(parseInt(id), eway_no);
    res.status(200).json({
      status: "success",
      message: "E-way number updated successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to update E-way number"
    });
  }
};

// Add handler for recalculating total
export const recalculateInvoiceTotal = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await recalculateInvoiceTotalService(parseInt(id));
    res.status(200).json({
      status: "success",
      message: "Invoice total recalculated successfully"
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to recalculate invoice total"
    });
  }
};