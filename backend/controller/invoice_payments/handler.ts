import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getBadRequest, getNotFoundRequest } from "../../utils/httpErrors";
import { getSuccess } from "../../utils/httpResponses";
import { 
  CreateInvoiceDTO, 
  UpdateInvoiceDTO, 
  CreateInvoiceItemDTO, 
  UpdateInvoiceItemDTO, 
  CreatePaymentDTO, 
  UpdatePaymentDTO 
} from "../../types/invoice_payments";

// ------------- INVOICE HANDLERS -------------

export async function createInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body as CreateInvoiceDTO;
    
    // Validate required fields
    if (!data.invoice_type || !data.customer_name || !data.customer_address || 
        !data.invoice_no || !data.invoice_date) {
      throw getBadRequest('Required invoice fields missing');
    }
    
    const invoice = await service.createInvoiceService(data);
    res.status(201).send(getSuccess(invoice));
  } catch (error) {
    next(error);
  }
}

export async function getInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const invoices = await service.getInvoicesService();
    res.send(getSuccess(invoices));
  } catch (error) {
    next(error);
  }
}

export async function getInvoiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const invoice = await service.getInvoiceByIdService(id);
    if (!invoice) {
      throw getNotFoundRequest('Invoice not found');
    }
    
    res.send(getSuccess(invoice));
  } catch (error) {
    next(error);
  }
}

export async function getInvoicesBySalesOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const salesOrderId = parseInt(req.params.salesOrderId);
    if (isNaN(salesOrderId)) {
      throw getBadRequest('Invalid sales order ID');
    }
    
    const invoices = await service.getInvoicesBySalesOrderService(salesOrderId);
    res.send(getSuccess(invoices));
  } catch (error) {
    next(error);
  }
}

export async function updateInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const data = req.body as UpdateInvoiceDTO;
    
    // Validate required fields
    if (!data.invoice_type || !data.customer_name || !data.customer_address || 
        !data.invoice_no || !data.invoice_date) {
      throw getBadRequest('Required invoice fields missing');
    }
    
    const invoice = await service.updateInvoiceService(id, data);
    res.send(getSuccess(invoice));
  } catch (error) {
    next(error);
  }
}

export async function deleteInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const result = await service.deleteInvoiceService(id);
    if (!result) {
      throw getNotFoundRequest('Invoice not found or could not be deleted');
    }
    
    res.send(getSuccess({ deleted: true }));
  } catch (error) {
    next(error);
  }
}

export async function updateInvoiceEwayNo(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const { eway_no } = req.body;
    if (!eway_no) {
      throw getBadRequest('E-way number is required');
    }
    
    const result = await service.updateInvoiceEwayNoService(id, eway_no);
    if (!result) {
      throw getNotFoundRequest('Invoice not found or could not be updated');
    }
    
    res.send(getSuccess({ updated: true }));
  } catch (error) {
    next(error);
  }
}

// ------------- INVOICE ITEMS HANDLERS -------------

export async function createInvoiceItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body as CreateInvoiceItemDTO;
    
    // Validate required fields
    if (!data.invoice_id || !data.item_name || !data.quantity || !data.rate) {
      throw getBadRequest('Required invoice item fields missing');
    }
    
    const item = await service.createInvoiceItemService(data);
    res.status(201).send(getSuccess(item));
  } catch (error) {
    next(error);
  }
}

export async function getInvoiceItems(req: Request, res: Response, next: NextFunction) {
  try {
    const invoiceId = parseInt(req.params.invoiceId);
    if (isNaN(invoiceId)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const invoice = await service.getInvoiceByIdService(invoiceId);
    if (!invoice) {
      throw getNotFoundRequest('Invoice not found');
    }
    
    res.send(getSuccess(invoice.items || []));
  } catch (error) {
    next(error);
  }
}

export async function updateInvoiceItem(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice item ID');
    }
    
    const data = req.body as UpdateInvoiceItemDTO;
    
    // Validate required fields
    if (!data.item_name || !data.quantity || !data.rate) {
      throw getBadRequest('Required invoice item fields missing');
    }
    
    const item = await service.updateInvoiceItemService(id, data);
    res.send(getSuccess(item));
  } catch (error) {
    next(error);
  }
}

export async function deleteInvoiceItem(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid invoice item ID');
    }
    
    const result = await service.deleteInvoiceItemService(id);
    if (!result) {
      throw getNotFoundRequest('Invoice item not found or could not be deleted');
    }
    
    res.send(getSuccess({ deleted: true }));
  } catch (error) {
    next(error);
  }
}

// ------------- PAYMENT HANDLERS -------------

export async function createPayment(req: Request, res: Response, next: NextFunction) {
  try {
    const data = req.body as CreatePaymentDTO;
    
    // Validate required fields
    if (!data.invoice_id || !data.payment_received || !data.received_date) {
      throw getBadRequest('Required payment fields missing');
    }
    
    const payment = await service.createPaymentService(data);
    res.status(201).send(getSuccess(payment));
  } catch (error) {
    next(error);
  }
}

export async function getPaymentsByInvoice(req: Request, res: Response, next: NextFunction) {
  try {
    const invoiceId = parseInt(req.params.invoiceId);
    if (isNaN(invoiceId)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const payments = await service.getPaymentsByInvoiceService(invoiceId);
    res.send(getSuccess(payments));
  } catch (error) {
    next(error);
  }
}

export async function updatePayment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid payment ID');
    }
    
    const data = req.body as UpdatePaymentDTO;
    
    // Validate required fields
    if (!data.payment_received || !data.received_date) {
      throw getBadRequest('Required payment fields missing');
    }
    
    const payment = await service.updatePaymentService(id, data);
    res.send(getSuccess(payment));
  } catch (error) {
    next(error);
  }
}

export async function deletePayment(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      throw getBadRequest('Invalid payment ID');
    }
    
    const result = await service.deletePaymentService(id);
    if (!result) {
      throw getNotFoundRequest('Payment not found or could not be deleted');
    }
    
    res.send(getSuccess({ deleted: true }));
  } catch (error) {
    next(error);
  }
}

export async function getPaymentSummary(req: Request, res: Response, next: NextFunction) {
  try {
    const invoiceId = parseInt(req.params.invoiceId);
    if (isNaN(invoiceId)) {
      throw getBadRequest('Invalid invoice ID');
    }
    
    const summary = await service.getPaymentSummaryService(invoiceId);
    res.send(getSuccess(summary));
  } catch (error) {
    next(error);
  }
}

export async function getOverdueInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const invoices = await service.getOverdueInvoicesService();
    res.send(getSuccess(invoices));
  } catch (error) {
    next(error);
  }
}