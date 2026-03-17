import { Router } from "express";
import auth from "./auth";
import users from "./users";
import roles from "./roles";
import admin from "./admin"
import locations from "./locations";
import raw_materials from "./raw_materials";
import packing_materials from "./packing_materials";
import standard_goods from "./standard_goods";
import internal_consumables from "./internal_consumables";
import sub_assembly_goods from "./sub_assembly_goods";
import semi_furnished_goods from "./semi_furnished_goods";
import inward from "./inward";
import item_master from "./item_master";
import vendor from "./vendor";
import vendor_quotation from "./vendor_quotation";
import vendor_items from "./vendor_items";
import inventory from "./inventory";
import enquiry from "./enquiry";
import quotations from "./quotations";
import sales_order from "./sales_order";
import closed_order from "./closed_order";
import customers from "./customers";
import contractors from "./contractors";
import sc_orders_list from "./sc_orders_list";
import invoice from "./invoice";
import invoice_items from "./invoice_items";
import  purchase_order  from "./purchase_order";
import po_grn from "./po_grn"
import bom from "./bom"
import mrpRouter from './mrp';
import productionPlanRouter from './production_plan';
import productionMnagementRouter from './production_management';
import workorder from "./workorder";
import grn from "./grn";
import visitor_records from "./visitor_records";
import gate_entry_registry from "./gate_entry_registry";
import material_gate_pass from "./material_gate_pass";
import machine_maintenance from "./machine_maintenance";
import qualityController from './quality';
import invoicePaymentsRouter from "./invoice_payments";
import installation from "./installation"

import employee from "./employee";
import performance_review from "./performance_review";
import attendance from "./attendance";
import leaves from "./leave";
import payroll from "./payroll";
import leavePolicy from "./leave_policy";
import activity from "./activity";
let router = Router();

router.use("/auth", auth);

router.use("/users", users)

router.use("/roles", roles)

router.use("/admin", admin)

router.use("/locations", locations)

router.use("/raw_materials", raw_materials)

router.use("/packing_materials", packing_materials)

router.use("/standard_goods", standard_goods);

router.use("/internal_consumables", internal_consumables);

router.use("/sub_assembly_goods", sub_assembly_goods);

router.use("/semi_furnished_goods", semi_furnished_goods);

router.use("/inward", inward);

router.use("/item-master", item_master);

router.use('/vendors', vendor);

router.use('/vendor_quotation', vendor_quotation);

router.use('/vendor_items', vendor_items);

router.use('/inventory', inventory);

router.use('/enquiry', enquiry);

router.use('/quotations', quotations);

router.use('/sales_order', sales_order);

router.use('/closed_order', closed_order);

router.use('/customers', customers);

router.use('/contractors', contractors);

router.use('/sc-orders-list', sc_orders_list);

router.use('/invoice', invoice);

router.use('/invoice-items', invoice_items);

router.use('/purchase_order', purchase_order);

router.use('/po_grn', po_grn);

router.use('/bom', bom);

router.use('/mrp', mrpRouter);

router.use('/production-plan', productionPlanRouter);

router.use('/production-management', productionMnagementRouter);    

router.use('/workorder', workorder);

router.use('/grn', grn);

router.use('/visitor-records', visitor_records);

router.use('/gate-entry-registry', gate_entry_registry);

router.use('/material-gate-pass', material_gate_pass);

router.use('/machine-maintenance', machine_maintenance);

router.use('/quality', qualityController);

router.use('/invoice_payments', invoicePaymentsRouter);

router.use('/installation', installation);

router.use('/employees', employee);

router.use('/performance-reviews', performance_review);

router.use('/attendance', attendance);

router.use('/leaves', leaves);

router.use('/payroll', payroll);

router.use('/leave-policy', leavePolicy);

router.use('/activity', activity);

export default router;
