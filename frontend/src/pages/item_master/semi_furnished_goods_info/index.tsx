import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { getSemiFurnishedGoodsById, deleteSemiFurnishedGoods, getSemiFurnishedGoodsDependencies } from "@/lib/api";

export default function SemiFurnishedGoodsInfo() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [item, setItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchItem() {
            try {
                setLoading(true);
                const data = await getSemiFurnishedGoodsById(id!);
                if (!data) {
                    setError("Item not found");
                } else {
                    console.log("Semi Furnished Goods Info - Fetched data:", data);
                    console.log("Semi Furnished Goods Info - Stage of Completion:", data.stage_of_completion);
                    console.log("Semi Furnished Goods Info - UOM:", data.uom);
                    console.log("Semi Furnished Goods Info - Is Stock Item:", data.is_stock_item);
                    console.log("Semi Furnished Goods Info - In Stock But Unused:", data.in_stock_but_unused);
                    setItem(data);
                }
            } catch (e) {
                setError("Item not found");
            } finally {
                setLoading(false);
            }
        }
        fetchItem();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 bg-teal-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </div>
                    <p className="text-gray-600">Loading semi furnished goods details...</p>
                </div>
            </div>
        );
    }
    if (error || !item) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                    </div>
                    <p className="text-red-600 font-medium">Semi furnished goods not found</p>
                </div>
            </div>
        );
    }

    const handleDelete = async () => {
        if (!id) return;
        try {
            const deps = await getSemiFurnishedGoodsDependencies(id);
            if (deps?.dependencyCount > 0) {
                const confirmCascade = window.confirm(`This item has ${deps.dependencyCount} related inventory records. Deleting will also remove those. Continue?`);
                if (!confirmCascade) return;
                await deleteSemiFurnishedGoods(id, true);
            } else {
                const confirmDelete = window.confirm("Are you sure you want to delete this item?");
                if (!confirmDelete) return;
                await deleteSemiFurnishedGoods(id, false);
            }
            toast.success("Semi-Furnished Good deleted successfully");
            navigate("/item-master/semi-furnished-goods");
        } catch (error) {
            toast.error("Failed to delete semi-furnished good");
        }
    };

    const generalFields = [
        { label: "Item Code", value: item.item_code },
        { label: "Item Name", value: item.item_name },
        { label: "Stage of Completion", value: item.stage_of_completion },
        { label: "Unit of Measure", value: item.uom },
        { label: "Process Pending", value: item.process_pending },
        { label: "Is Stock Item", value: item.is_stock_item },
        { label: "Batch Controlled", value: item.batch_controlled },
        { label: "Quality Check Required", value: item.quality_check_required ? "Yes" : "No" },
        { label: "Category", value: item.category },
        { label: "HSN/SAC Code", value: item.hsn_code }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-teal-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 011-1h1a2 2 0 100-4H7a1 1 0 01-1-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    Semi Furnished Goods Details
                                </h1>
                                <p className="text-gray-600 mt-1">View and manage semi furnished goods information</p>
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span>Download Excel</span>
                            </button>
                            <button
                                onClick={() => navigate(`/item-master/semi-furnished-goods/edit/${item.id}`)}
                                className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span>Edit</span>
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                <span>Delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8 space-y-6">
                {/* General Information Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-teal-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                                <p className="text-gray-600 text-sm">Basic details and specifications</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {generalFields.map(({ label, value }, index) => (
                                <div className="space-y-2" key={index}>
                                    <div className="flex items-center space-x-2">
                                        <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                                        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                                    </div>
                                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                                        {value || "-"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
