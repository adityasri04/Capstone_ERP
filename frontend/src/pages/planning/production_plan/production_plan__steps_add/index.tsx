import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import ProdPlanSteps, { ProductionFormValues } from "@/components/forms/prodPlanSteps";
import { 
  getProductByBomProductId, 
  getProductionPlansByBomProductId,
  createProductionPlan, 
  createProductionStep, 
  createStepParameter, 
  createStepItem 
} from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ProdPlanStepsAdd() {
    const navigate = useNavigate();
    const params = useParams();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [productData, setProductData] = useState<any>(null);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [existingPlan, setExistingPlan] = useState<any>(null);
    
    // Extract IDs from URL
    const extractIds = () => {
        // Extract paths from URL
        const paths = location.pathname.split('/');
        let bomId = null;
        let productId = null;
        
        // Find "information" segments which indicate IDs
        for (let i = 0; i < paths.length - 1; i++) {
            if (paths[i] === 'information' && i + 1 < paths.length) {
                if (!bomId) {
                    bomId = paths[i + 1];
                } else if (!productId) {
                    productId = paths[i + 1];
                }
            }
        }
        
        // Also check params directly (may be different route structure)
        if (!bomId && params.bomId) bomId = params.bomId;
        if (!productId && params.productId) productId = params.productId;
        
        return { bomId, productId };
    };
    
    const { bomId, productId } = extractIds();
    
    useEffect(() => {
        async function fetchProductDetails() {
            if (!productId) {
                setFetchLoading(false);
                toast.error("Product ID is missing");
                return;
            }
            
            try {
                // Get product data
                const data = await getProductByBomProductId(productId);
                console.log("Product data:", data);
                setProductData(data);
                
                // Check for existing plans
                const plans = await getProductionPlansByBomProductId(productId);
                console.log("Existing plans:", plans);
                
                if (plans && plans.length > 0) {
                    setExistingPlan(plans[0]);
                }
            } catch (error) {
                console.error("Error fetching product data:", error);
                toast.error("Failed to fetch product details");
            } finally {
                setFetchLoading(false);
            }
        }
        
        fetchProductDetails();
    }, [productId]);
    
    async function handleSubmit(data: ProductionFormValues) {
    if (!productId) {
        toast.error("Product ID is missing");
        return;
    }
    
    setLoading(true);
    try {
        console.log("Form data:", data);
        
        // Get or create production plan
        let planId: number;
        
        if (existingPlan) {
            planId = existingPlan.plan_id;
            console.log("Using existing plan:", planId);
        } else {
            console.log("Creating new plan for product:", productId);
            const planResponse = await createProductionPlan({
                bom_product_id: productId,
                plan_name: data.plan_name,
                production_completed: 'No'
            });
            
            console.log("Plan creation response:", planResponse);
            
            if (!planResponse || !planResponse.plan_id) {
                console.error("Invalid plan creation response:", planResponse);
                throw new Error("Failed to create production plan");
            }
            
            planId = planResponse.plan_id;
        }
        
        // Create the step
        console.log("Creating step for plan ID:", planId);
        const stepResponse = await createProductionStep({
            plan_id: planId,
            step_name: data.step_name,
            step_order: data.step_order,
            inhouse: data.inhouse,
            parameter_qty: data.parameter_qty,
            uom: data.uom,
            inhouse_location_area_operator_name: data.inhouse_location_area_operator_name || undefined,
            inhouse_start_date: data.inhouse_start_date || undefined,
            inhouse_end_date: data.inhouse_end_date || undefined,
            wo_number: data.wo_number || undefined,
            mat_dispatch_date: data.mat_dispatch_date || undefined,
            contractor_name: data.contractor_name || undefined,
            mat_received_date: data.mat_received_date || undefined,
            wo_date: data.wo_date || undefined
        });
        
        console.log("Step creation response:", stepResponse);
        
        if (!stepResponse || !stepResponse.step_id) {
            console.error("Invalid step creation response:", stepResponse);
            throw new Error("Failed to create production step");
        }
        
        const stepId = stepResponse.step_id;
        
        // Create all parameters
        const parameterPromises = data.parameters
            .filter(param => param.param_name) // Only process valid parameters
            .map(param => 
                createStepParameter({
                    step_id: stepId,
                    param_name: param.param_name,
                    param_value: param.param_value || "", // Empty string for production parameters
                    production_parameter_type: param.production_parameter_type,
                    check_box: param.check_box
                })
            );
        
        await Promise.all(parameterPromises);
        
        // Create stage input items
        const stageInputPromises = data.stageInputs
            .filter(input => input.material_name)
            .map(input => 
                createStepItem({
                    step_id: stepId,
                    item_name: input.material_name,
                    item_type: 'stage_input'
                })
            );
        
        await Promise.all(stageInputPromises);
        
        // Create stage output items
        const stageOutputPromises = data.stageOutputs
            .filter(output => output.material_name)
            .map(output => 
                createStepItem({
                    step_id: stepId,
                    item_name: output.material_name,
                    item_type: 'stage_output'
                })
            );
        
        await Promise.all(stageOutputPromises);
        
        toast.success("Production step added successfully!");
        
        // Navigate back to product page
        if (bomId) {
            navigate(`/planning/production-plan/information/${bomId}/information/${productId}`);
        } else {
            navigate(-1);
        }
    } catch (error) {
        console.error("Error creating production plan:", error);
        toast.error("Failed to create production step. Please try again.");
    } finally {
        setLoading(false);
    }
}
    
    if (fetchLoading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="h-8 w-8 animate-spin mr-2" />
                <span>Loading...</span>
            </div>
        );
    }
    
    if (!productId || !productData) {
        return (
            <div className="flex flex-col items-center justify-center h-screen">
                <div className="text-red-500 text-xl mb-4">Product not found</div>
                <button 
                    className="px-4 py-2 bg-blue-600 text-white rounded" 
                    onClick={() => navigate(-1)}
                >
                    Go Back
                </button>
            </div>
        );
    }
    
    return (
        <div className="p-8">
            <h1 className="text-3xl">
                {existingPlan ? 'Add Step to Existing Plan' : 'Create Production Plan & Step'}
            </h1>
            
            {existingPlan && (
                <div className="mt-2 mb-4 bg-blue-50 border border-blue-200 p-3 rounded">
                    <p>Adding to existing plan: <strong>{existingPlan.plan_name}</strong></p>
                </div>
            )}
            
            <div className="my-4 p-4 bg-slate-50 rounded-lg">
                <h2 className="text-xl font-medium">Product: {productData.product_name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                    <div>
                        <span className="font-medium">Customer:</span> {productData.customer_name || 'N/A'}
                    </div>
                    <div>
                        <span className="font-medium">Quantity:</span> {productData.quantity || 'N/A'}
                    </div>
                    {productData.company_name && (
                        <div>
                            <span className="font-medium">Company:</span> {productData.company_name}
                        </div>
                    )}
                </div>
            </div>
            
            <div className="mt-8">
                <ProdPlanSteps
                    onSubmit={handleSubmit}
                    onCancel={() => navigate(-1)}
                    isLoading={loading}
                    productName={productData.product_name}
                    initialData={{
                        plan_name: existingPlan ? existingPlan.plan_name : `Production Plan for ${productData.product_name || 'Product'}`
                    }}
                />
            </div>
        </div>
    );
}