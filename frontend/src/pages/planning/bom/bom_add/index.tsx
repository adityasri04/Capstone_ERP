import BOMForm, { BOMFormValues } from "@/components/forms/planning_bom_add";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  createBom, 
  searchSalesOrders, 
  getSalesOrderItemsForBom, 
  createBomProduct, 
  getItemMasterProductsForBom 
} from "@/lib/api";
import { toast } from "sonner";

export default function BomAdd() {
    const navigate = useNavigate();
    const [salesOrders, setSalesOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [itemMasterProducts, setItemMasterProducts] = useState<any[]>([]);

    // Fetch available sales orders for the dropdown and item master products
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [orders, products] = await Promise.all([
                    searchSalesOrders(),
                    getItemMasterProductsForBom()
                ]);
                setSalesOrders(orders || []);
                setItemMasterProducts(products || []);
            } catch (error) {
                console.error("Error fetching data:", error);
                toast.error("Failed to load required data");
            } finally {
                setLoading(false);
            }
        };
        
        loadData();
    }, []);

    // Helper function to find matching item in item master
    const findMatchingItemId = (productName: string, itemCode?: string | null): number | null => {
        // Try to find by exact name match
        const exactNameMatch = itemMasterProducts.find(
            item => item.item_name.toLowerCase() === productName.toLowerCase()
        );
        if (exactNameMatch) return exactNameMatch.item_id;
        
        // Try to find by item code if available
        if (itemCode) {
            const codeMatch = itemMasterProducts.find(
                item => item.item_code === itemCode
            );
            if (codeMatch) return codeMatch.item_id;
        }
        
        // Try to find by partial name match
        const partialNameMatch = itemMasterProducts.find(
            item => productName.toLowerCase().includes(item.item_name.toLowerCase()) || 
                   item.item_name.toLowerCase().includes(productName.toLowerCase())
        );
        if (partialNameMatch) return partialNameMatch.item_id;
        
        // No match found
        return null;
    };

    async function handleSubmit(data: BOMFormValues) {
        try {
            setLoading(true);
            
            // 1. Get the selected sales order details
            const selectedOrder = salesOrders.find(order => 
                order.sales_closed_order_id.toString() === data.sales_order_id
            );

            if (!selectedOrder) {
                toast.error("Selected sales order not found");
                return;
            }
            
            // 2. Create the BOM
            const bomData = {
                sales_order_id: parseInt(data.sales_order_id, 10),
                customer_name: selectedOrder.customer_name,
                company_name: selectedOrder.customer_name, // You might want to adjust this if company_name is available
                so_date: data.date
            };
            
            const createdBom = await createBom(bomData);
            
            // 3. Get the sales order items
            const salesOrderItems = await getSalesOrderItemsForBom(parseInt(data.sales_order_id, 10));
            
            if (!salesOrderItems || salesOrderItems.length === 0) {
                toast.warning("No items found in the selected sales order");
                // Continue anyway as the BOM has been created
            }
            
            // 4. Create BOM products for each sales order item, with proper item master ID lookup
            if (salesOrderItems && salesOrderItems.length > 0 && createdBom) {
                const successItems = [];
                const failedItems = [];
                
                for (const item of salesOrderItems) {
                    try {
                        // Find matching item_id in item_master by product name or item code
                        const itemMasterId = findMatchingItemId(item.product_name, item.Item_code);
                        
                        if (!itemMasterId) {
                            console.warn(`No matching item found in item master for: ${item.product_name}`);
                            failedItems.push(item.product_name);
                            continue;
                        }
                        
                        // Create BOM product with the found item_id
                        await createBomProduct({
                            bom_id: createdBom.bom_id,
                            sales_order_item_id: item.id,
                            product_item_id: itemMasterId, // Use the found item_id from item_master
                            quantity: item.quantity
                        });
                        
                        successItems.push(item.product_name);
                    } catch (error) {
                        console.error(`Error creating BOM product for ${item.product_name}:`, error);
                        failedItems.push(item.product_name);
                    }
                }
                
                // Show success/failure messages
                if (successItems.length > 0) {
                    if (failedItems.length > 0) {
                        toast.warning(`Created BOM with ${successItems.length} out of ${salesOrderItems.length} products`);
                    } else {
                        toast.success("BOM created successfully with all products");
                    }
                } else if (failedItems.length > 0) {
                    toast.error("Failed to add any products to BOM");
                }
            }
            
            navigate("/planning/bom");
        } catch (error: any) {
            console.error("Error creating BOM:", error);
            toast.error(error?.response?.data?.message || "Failed to create BOM");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <h1 className="text-3xl font-bold text-gray-700">Add BOM</h1>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
                    <BOMForm
                        onSubmit={handleSubmit}
                        onCancel={() => navigate(-1)}
                        salesOrders={salesOrders}
                        loading={loading}
                    />
                </div>
            </div>
        </div>
    );
}