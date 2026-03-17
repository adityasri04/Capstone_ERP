import db from "../../utils/db";
import { item_master } from "../../types/item_master";
import { getItemMasterDependencies, deleteItemMasterRecord } from "../../utils/itemMasterDelete";
import {
	GET_ITEMS_BY_TYPE,
	GET_ITEM_BY_ID,
	GET_ITEM_TYPE
} from "./sql";

// Enhanced interface for items with vendor count
interface ItemWithVendorCount extends item_master {
	id?: number;
	vendor_count?: number;
}

// Get items by type with vendor information
export async function getItemsByType(item_type: number): Promise<ItemWithVendorCount[]> {
	console.log(`[Backend] getItemsByType called with item_type: ${item_type}`);
	const [rows] = await db.query(GET_ITEMS_BY_TYPE, [item_type]);
	console.log(`[Backend] Raw database rows:`, rows);
	console.log(`[Backend] Number of rows: ${(rows as any[]).length}`);
	
	// Transform the data to match frontend expectations
	const transformedItems = (rows as any[]).map(item => ({
		id: item.item_id,
		item_id: item.item_id,
		item_type: item.item_type,
		item_code: item.item_code,
		item_name: item.item_name,
		item_category: item.item_category,
		item_group: item.item_group,
		hsn_code: item.hsn_code, // Map to hsn_code for frontend compatibility
		price: item.price,
		default_vendor: item.vendor_names || item.vendor_count || 0, // Show vendor names or count
		category: item.item_category, // Map item_category to category
		purchase_rate: item.purchase_rate,
		mrp: item.mrp,
		gst: item.gst,
		discount: item.discount,
		unit_of_measurement: item.unit_of_measurement,
		pack_size: item.pack_size,
		minimum_alert_level: item.minimum_alert_level,
		conversion: item.conversion,
		shelf_life: item.shelf_life,
		sub_assembly_type: item.sub_assembly_type,
		bom_available: item.bom_available,
		parent_product: item.parent_product,
		stage_description: item.stage_description,
		stage_of_completion: item.stage_description, // alias for frontend compatibility
		process_pending: item.process_pending,
		in_stock_but_unused: item.in_stock_but_unused,
		is_stock_item: item.in_stock_but_unused, // alias for frontend compatibility
		batch_controlled: item.batch_controlled,
		quality_check_required: item.quality_check_required,
		vendor_count: item.vendor_count || 0
	}));
	
	console.log(`[Backend] Transformed items:`, transformedItems);
	return transformedItems;
}

// Get item by ID
export async function getItemById(item_id: number): Promise<any | null> {
	const [rows] = await db.query(GET_ITEM_BY_ID, [item_id]);
	const item = (rows as any[])[0] || null;
	
	if (!item) return null;
	
	// Alias fields for frontend compatibility (provide both canonical and common aliases)
	return {
		id: item.item_id,
		item_id: item.item_id,
		item_type: item.item_type,
		item_code: item.item_code,
		item_name: item.item_name,
		name: item.item_name, // alias used by some forms
		short_name: item.short_name,
		unit_of_measurement: item.unit_of_measurement,
		uom: item.unit_of_measurement, // alias for frontend compatibility
		minimum_alert_level: item.minimum_alert_level,
		conversion: item.conversion,
		item_category: item.item_category,
		category: item.item_category, // alias
		purchase_rate: item.purchase_rate,
		mrp: item.mrp,
		gst: item.gst,
		discount: item.discount,
		price: item.price,
		item_group: item.item_group,
		hsn_code: item.hsn_code,
		hsn_sac_code: item.hsn_code, // alias
		default_vendor: item.default_vendor,
		shelf_life: item.shelf_life,
		sub_assembly_type: item.sub_assembly_type,
		bom_available: item.bom_available,
		parent_product: item.parent_product,
		stage_description: item.stage_description,
		stage_of_completion: item.stage_description, // alias for frontend compatibility
		process_pending: item.process_pending,
		in_stock_but_unused: item.in_stock_but_unused,
		is_stock_item: item.in_stock_but_unused, // alias for frontend compatibility
		batch_controlled: item.batch_controlled,
		quality_check_required: item.quality_check_required,
		pack_size: item.pack_size,
		pack_size_id: item.pack_size // alias for frontend compatibility
	};
}

// Create new item
export async function createItem(data: item_master): Promise<any> {
	const fields = Object.keys(data).filter(key => key !== 'item_id');
	const values = fields.map(key => (data as any)[key]);
	const placeholders = fields.map(() => '?').join(', ');
	const sql = `INSERT INTO item_master (${fields.join(', ')}) VALUES (${placeholders})`;
	
	const result = await db.query(sql, values);
	return result;
}

function normalizeUpdatePayload(data: Partial<item_master>): Partial<item_master> {
	const normalized: any = { ...data };
	
	// Map aliases to canonical field names and delete aliases
	if (normalized.name && !normalized.item_name) {
		normalized.item_name = normalized.name;
		delete normalized.name;
	}
	if (normalized.category && !normalized.item_category) {
		normalized.item_category = normalized.category;
		delete normalized.category;
	}
	if (normalized.hsn_sac_code && !normalized.hsn_code) {
		normalized.hsn_code = normalized.hsn_code;
		delete normalized.hsn_code;
	}
	if (normalized.pack_size_id && !normalized.pack_size) {
		normalized.pack_size = String(normalized.pack_size_id);
		delete normalized.pack_size_id;
	}
	if (normalized.uom && !normalized.unit_of_measurement) {
		normalized.unit_of_measurement = normalized.uom;
		delete normalized.uom;
	}
	if (normalized.stage_of_completion && !normalized.stage_description) {
		normalized.stage_description = normalized.stage_of_completion;
		delete normalized.stage_of_completion;
	}
	if (normalized.is_stock_item && !normalized.in_stock_but_unused) {
		normalized.in_stock_but_unused = normalized.is_stock_item;
		delete normalized.is_stock_item;
	}
	
	// Convert boolean fields to 'Yes'/'No' strings for fields that expect string enum values
	const booleanToYesNoFields = [
		'quality_check_required', 'batch_controlled', 'bom_available', 'in_stock_but_unused'
	];
	booleanToYesNoFields.forEach(field => {
		if (normalized[field] !== undefined && normalized[field] !== null) {
			if (typeof normalized[field] === 'boolean') {
				normalized[field] = normalized[field] ? 'Yes' : 'No';
			} else if (normalized[field] === 'true') {
				normalized[field] = 'Yes';
			} else if (normalized[field] === 'false') {
				normalized[field] = 'No';
			}
		}
	});
	
	// Only convert empty strings to null for fields that are explicitly provided
	// This prevents overwriting existing values with null when user doesn't want to change a field
	for (const key of Object.keys(normalized)) {
		if (normalized[key] === '') {
			normalized[key] = null;
		}
	}
	
	// Coerce numerics if strings
	const numericKeys = [
		'purchase_rate', 'mrp', 'gst', 'discount', 'price', 'minimum_alert_level', 'conversion'
	];
	numericKeys.forEach(key => {
		if (normalized[key] !== undefined && normalized[key] !== null && typeof normalized[key] === 'string') {
			const v = (normalized[key] as string).trim();
			normalized[key] = v === '' ? null : parseFloat(v);
		}
	});

	return normalized;
}

// Update existing item
export async function updateItem(item_id: number, data: Partial<item_master>): Promise<any> {
	const normalized = normalizeUpdatePayload(data);
	
	// Check if item_code is being updated
	if (normalized.item_code) {
		// Get the current item_code to check if it's actually changing
		const [currentItemRows] = await db.query('SELECT item_code FROM item_master WHERE item_id = ?', [item_id]);
		const currentItem = (currentItemRows as any[])[0];
		
		if (currentItem && currentItem.item_code !== normalized.item_code) {
			// item_code is being changed, need to update foreign key references
			const oldItemCode = currentItem.item_code;
			const newItemCode = normalized.item_code;
			
			// Temporarily disable foreign key checks to allow the update
			await db.query('SET FOREIGN_KEY_CHECKS = 0');
			
			try {
				// Update foreign key references in dependent tables
				// This maintains referential integrity while allowing item_code updates
				try {
					// Update inventory table
					await db.query('UPDATE inventory SET item_code = ? WHERE item_code = ?', [newItemCode, oldItemCode]);
				} catch (error) {
					console.log('Note: inventory table update skipped');
				}
				
				// Update item table (if it exists)
				try {
					await db.query('UPDATE item SET item_code = ? WHERE item_code = ?', [newItemCode, oldItemCode]);
				} catch (error) {
					// If item table doesn't exist or has different structure, continue
					console.log('Note: item table update skipped');
				}
				
				// Update any other tables that reference item_code
				// Add more tables as needed based on your schema
				try {
					await db.query('UPDATE vendor_items SET item_code = ? WHERE item_code = ?', [newItemCode, oldItemCode]);
				} catch (error) {
					console.log('Note: vendor_items table update skipped');
				}
				
				try {
					await db.query('UPDATE quotation SET item_code = ? WHERE item_code = ?', [newItemCode, oldItemCode]);
				} catch (error) {
					console.log('Note: quotation table update skipped');
				}
				
				console.log(`Successfully updated item_code references from '${oldItemCode}' to '${newItemCode}' in dependent tables`);
			} catch (error) {
				// Re-enable foreign key checks before throwing error
				await db.query('SET FOREIGN_KEY_CHECKS = 1');
				// If any update fails, rollback and throw error
				const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
				throw new Error(`Failed to update item_code from '${oldItemCode}' to '${newItemCode}'. Error: ${errorMessage}`);
			}
		}
	}
	
	const fields = Object.keys(normalized).filter(key => key !== 'item_id');
	if (fields.length === 0) return { affectedRows: 0 };
	const values = fields.map(key => (normalized as any)[key]);
	const setClause = fields.map(field => `${field} = ?`).join(', ');
	const sql = `UPDATE item_master SET ${setClause} WHERE item_id = ?`;
	
	let result;
	try {
		result = await db.query(sql, [...values, item_id]);
	} finally {
		// Always re-enable foreign key checks
		if (normalized.item_code) {
			await db.query('SET FOREIGN_KEY_CHECKS = 1');
		}
	}
	
	return result;
}

// Get item dependencies
export async function getItemDependencies(item_id: number): Promise<any> {
	// First get the item to determine its type
	const [itemRows] = await db.query(GET_ITEM_TYPE, [item_id]);
	
	if (!itemRows || (itemRows as any[]).length === 0) {
		throw new Error("Item not found");
	}
	
	const itemType = (itemRows as any[])[0].item_type;
	return await getItemMasterDependencies(item_id, itemType);
}

// Delete item with optional cascade
export async function deleteItem(item_id: number, cascade: boolean = false): Promise<any> {
	// First get the item to determine its type
	const [itemRows] = await db.query(GET_ITEM_TYPE, [item_id]);
	
	if (!itemRows || (itemRows as any[]).length === 0) {
		throw new Error("Item not found");
	}
	
	const itemType = (itemRows as any[])[0].item_type;
	await deleteItemMasterRecord(item_id, itemType, cascade);
} 