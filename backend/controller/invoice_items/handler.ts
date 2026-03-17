import { Request, Response } from "express";
import { createInvoiceItemService, getInvoiceItemsService, getInvoiceItemByIdService, updateInvoiceItemService, deleteInvoiceItemService } from "./service";

export const createInvoiceItem = async (req: Request, res: Response) => {
  try {
    const result = await createInvoiceItemService(req.body);
    res.status(201).json({
      status: "success",
      message: "Invoice item created successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to create invoice item"
    });
  }
};

export const getInvoiceItems = async (req: Request, res: Response) => {
  try {
    const { invoice_id } = req.query;
    const result = await getInvoiceItemsService(invoice_id ? Number(invoice_id) : undefined);
    res.status(200).json({
      status: "success",
      message: "Invoice items retrieved successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to retrieve invoice items"
    });
  }
};

export const getInvoiceItemById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await getInvoiceItemByIdService(Number(id));
    res.status(200).json({
      status: "success",
      message: "Invoice item retrieved successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to retrieve invoice item"
    });
  }
};

export const updateInvoiceItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await updateInvoiceItemService(Number(id), req.body);
    res.status(200).json({
      status: "success",
      message: "Invoice item updated successfully",
      payload: result
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to update invoice item"
    });
  }
};

export const deleteInvoiceItem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await deleteInvoiceItemService(Number(id));
    res.status(200).json({
      status: "success",
      message: "Invoice item deleted successfully"
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      message: error.message || "Failed to delete invoice item"
    });
  }
};
