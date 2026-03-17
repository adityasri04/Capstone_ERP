import { Request, Response, NextFunction } from "express";
import * as service from "./service";
import { getSuccess } from "../../utils/httpResponses";

export async function getAllCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const customers = await service.getAllCustomersService();
    res.send(getSuccess(customers));
  } catch (err) {
    next(err);
  }
}

export async function getCustomerById(req: Request, res: Response, next: NextFunction) {
  try {
    const customer = await service.getCustomerByIdService(Number(req.params.id));
    res.send(getSuccess(customer));
  } catch (err) {
    next(err);
  }
}

export async function createCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    await service.createCustomerService(req.body);
    res.send(getSuccess("Customer created successfully."));
  } catch (err) {
    next(err);
  }
}

export async function updateCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateCustomerService(Number(req.params.id), req.body);
    res.send(getSuccess("Customer updated successfully."));
  } catch (err) {
    next(err);
  }
}

export async function deleteCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteCustomerService(Number(req.params.id));
    res.send(getSuccess("Customer deleted successfully."));
  } catch (err) {
    next(err);
  }
}

export async function searchCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const name = req.query.q as string; // 'q' is the query parameter for search
    const customers = await service.searchCustomersByNameService(name);
    res.send(getSuccess(customers));
  } catch (err) {
    next(err);
  }
}

export async function getAllDealers(req: Request, res: Response, next: NextFunction) {
  try {
    const dealers = await service.getAllDealersService();
    res.send(getSuccess(dealers));
  } catch (err) {
    next(err);
  }
}

export async function updateCustomerSummary(req: Request, res: Response, next: NextFunction) {
  try {
    await service.updateCustomerSummaryService();
    res.send(getSuccess("Customer summary updated successfully."));
  } catch (err) {
    next(err);
  }
}

// End Customer Handlers
export async function createEndCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    const { dealer_name, end_customer_name } = req.body;
    if (!dealer_name || !end_customer_name) {
      res.status(400).json({ error: "Dealer name and end customer name are required" });
      return;
    }
    await service.createEndCustomerService(dealer_name, end_customer_name);
    res.send(getSuccess("End customer created successfully."));
  } catch (err: any) {
    next(err);
  }
}

export async function getEndCustomersByDealer(req: Request, res: Response, next: NextFunction) {
  try {
    const dealerName = req.query.dealer_name as string;
    if (!dealerName) {
      res.status(400).json({ error: "Dealer name is required" });
      return;
    }
    const endCustomers = await service.getEndCustomersByDealerService(dealerName);
    res.send(getSuccess(endCustomers));
  } catch (err) {
    next(err);
  }
}

export async function getEndCustomersByCustomerName(req: Request, res: Response, next: NextFunction) {
  try {
    const customerName = req.query.customer_name as string;
    if (!customerName) {
      res.status(400).json({ error: "Customer name is required" });
      return;
    }
    const endCustomers = await service.getEndCustomersByCustomerNameService(customerName);
    res.send(getSuccess(endCustomers));
  } catch (err) {
    next(err);
  }
}

export async function getAllEndCustomers(req: Request, res: Response, next: NextFunction) {
  try {
    const endCustomers = await service.getAllEndCustomersService();
    res.send(getSuccess(endCustomers));
  } catch (err) {
    next(err);
  }
}

export async function deleteEndCustomer(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteEndCustomerService(Number(req.params.id));
    res.send(getSuccess("End customer deleted successfully."));
  } catch (err) {
    next(err);
  }
}

export async function getDealerAnalytics(req: Request, res: Response, next: NextFunction) {
  try {
    const customerId = Number(req.params.id);
    const analytics = await service.getDealerAnalyticsService(customerId);
    res.send(getSuccess(analytics));
  } catch (err) {
    next(err);
  }
}