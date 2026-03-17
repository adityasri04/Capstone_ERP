import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { MRPBATable } from "@/components/tables/mrpBATable";
import { getProductComponentsWithAvailability, deleteBatchAllocation, getBatchAllocationsForComponent, lockProductAllocations, checkProductLockStatus } from "@/lib/api";
import { toast } from "sonner";
import { Lock } from "lucide-react";

interface ComponentWithAvailability {
    id: number;
    name: string;
    required_quantity: number;
    item_master_id: number;
    rm_pm_item_id: number;
    allocated_status: string;
    item_name: string;
    item_code: string;
    unit_of_measurement: string;
    available_quantity: number;
    allocated_quantity: number;
}

export default function mrpBA() {
    const navigate = useNavigate();
    const { id: bomId, ba_id: productItemId } = useParams<{ id: string; ba_id: string }>();
    const [searchParams] = useSearchParams();
    const [data, setData] = useState<ComponentWithAvailability[]>([]);
    const [loading, setLoading] = useState(true);
    const [, setError] = useState<string | null>(null);

    const [locked, setLocked] = useState(false);
    const cols = columns(onEdit, onDelete, onView, locked);



    useEffect(() => {
        console.log("MRP Batch Allocation - productItemId:", productItemId, "type:", typeof productItemId);
        if (productItemId && productItemId !== 'undefined' && productItemId !== 'NaN') {
            fetchComponents();
        } else {
            console.error("Invalid productItemId:", productItemId);
            setError("Invalid product ID");
            setLoading(false);
        }
    }, [productItemId]);

     useEffect(() => {
        async function checkLockStatus() {
            if (productItemId && productItemId !== 'undefined' && productItemId !== 'NaN') {
                try {
                    const status = await checkProductLockStatus(parseInt(productItemId));
                    setLocked(status.is_locked);
                } catch (err) {
                    console.error("Error checking lock status:", err);
                }
            }
        }
        checkLockStatus();
    }, [productItemId]);

    // Refresh data when page becomes visible again (e.g., after returning from add page)
    useEffect(() => {
        const handleFocus = () => {
            console.log("Page focused - refreshing components data");
            if (productItemId && productItemId !== 'undefined' && productItemId !== 'NaN') {
                fetchComponents();
            }
        };

        const handleVisibilityChange = () => {
            if (!document.hidden && productItemId && productItemId !== 'undefined' && productItemId !== 'NaN') {
                console.log("Page became visible - refreshing components data");
                fetchComponents();
            }
        };

        window.addEventListener('focus', handleFocus);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('focus', handleFocus);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [productItemId]);

    // Check for success parameter and show success message
    useEffect(() => {
        const success = searchParams.get('success');

        if (success === 'true') {
            toast.success("Batch allocation added successfully! Data refreshed.");

            // Force refresh data when returning from add page
            if (productItemId && productItemId !== 'undefined' && productItemId !== 'NaN') {
                console.log("Refreshing data after successful allocation");
                fetchComponents();
            }

            // Remove the success and refresh parameters from URL without causing a reload
            const newSearchParams = new URLSearchParams(searchParams);
            newSearchParams.delete('success');
            newSearchParams.delete('refresh');
            navigate(`/planning/mrp/information/${bomId}/batch-allocation/${productItemId}${newSearchParams.toString() ? '?' + newSearchParams.toString() : ''}`, { replace: true });
        }
    }, [searchParams, bomId, productItemId, navigate]);

    async function fetchComponents() {
        if (!productItemId) return;

        try {
            setLoading(true);
            setError(null);
            const components = await getProductComponentsWithAvailability(parseInt(productItemId));
            setData(components);
        } catch (err: any) {
            setError(err.message || "Failed to fetch components");
            toast.error("Failed to fetch components");
        } finally {
            setLoading(false);
        }
    }

    function onEdit(id: string): void {
    // Navigate to batch allocation ADD page for this component
    navigate(`/planning/mrp/information/${bomId}/batch-allocation/${productItemId}/add?componentId=${id}`);
}

    function onView(id: string): void {
        // Navigate to component details view page
        navigate(`/planning/mrp/information/${bomId}/batch-allocation/${productItemId}/view/${id}`);
    }

    async function onDelete(componentId: string): Promise<void> {
        try {
            // Get all batch allocations for this component first
            const batchAllocations = await getBatchAllocationsForComponent(parseInt(componentId));

            if (batchAllocations.length === 0) {
                toast.info("No batch allocations found for this component");
                return;
            }

            // Create a list of batch allocations for user selection
            const allocationList = batchAllocations.map((allocation: { self_batch_no: any; allocated_qty: any; supplier_name: any; }, index: number) =>
                `${index + 1}. Batch: ${allocation.self_batch_no || 'N/A'} - Quantity: ${allocation.allocated_qty} (Supplier: ${allocation.supplier_name || 'N/A'})`
            ).join('\n');

            // Show confirmation dialog with details
            const confirmed = window.confirm(
                `Delete all batch allocations for this component?\n\nBatch Allocations:\n${allocationList}\n\nThis will delete ${batchAllocations.length} allocation(s) and cannot be undone.`
            );

            if (!confirmed) {
                return;
            }

            // Delete all batch allocations for this component
            let deletedCount = 0;
            for (const allocation of batchAllocations) {
                try {
                    await deleteBatchAllocation(allocation.batch_id, parseInt(componentId));
                    deletedCount++;
                } catch (err: any) {
                    console.error(`Error deleting batch allocation ${allocation.batch_id}:`, err);
                    toast.error(`Failed to delete batch allocation: ${err.message || "Unknown error"}`);
                }
            }

            if (deletedCount > 0) {
                toast.success(`Successfully deleted ${deletedCount} batch allocation(s)`);
                // Refresh the data
                fetchComponents();
            }
        } catch (err: any) {
            console.error("Error deleting batch allocations:", err);
            toast.error("Failed to delete batch allocations: " + (err.message || "Unknown error"));
        }
    }

    async function handleLockAllocations() {
        if (!productItemId || locked) return;

        try {
            const confirmed = window.confirm(
                'Are you sure you want to lock these allocations? This will update inventory used quantities and cannot be undone.'
            );

            if (!confirmed) return;

            await lockProductAllocations(parseInt(productItemId));
            setLocked(true);
            toast.success("Allocations locked successfully! Inventory has been updated.");
        } catch (err: any) {
            console.error("Error locking allocations:", err);
            toast.error("Failed to lock allocations: " + (err.message || "Unknown error"));
        }
    }

    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-4">
                <h1 className="text-3xl">MRP Batch Allocation - Product {productItemId}</h1>
                <button
                    onClick={handleLockAllocations}
                    disabled={locked}
                    className={`px-4 py-2 flex items-center gap-2 rounded 
                        ${locked
                            ? "bg-gray-400 cursor-not-allowed text-white"
                            : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white"}
                    `}
                >
                    <Lock size={18} />
                    {locked ? "Locked" : "Lock Allocation"}
                </button>
            </div>
            <hr className="my-4" />
            <div className="mt-8">
                <MRPBATable
                    columns={cols}
                    data={data}
                    isLoading={loading}
                />
            </div>
        </div>
    )
}



