import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { getFinishedGoodsById, getItemDependencies, deleteItem } from "@/lib/api";
import { ProductFormulation } from "@/components/tables/productFormulation";
import api from "@/lib/api";
import { useMutation, useQuery } from "react-query";
import { formulationColumns } from "./formulationColumns";
import { queryClient } from "@/lib/query";

export default function FinishedGoodInfo() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [item, setItem] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const deleteMutation2 = useMutation({
        mutationFn: (id: string) => api.delete(`/bom/product-items/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries("product-formulation");
        },
    });
    function onDelete2(id: string) {
        deleteMutation2.mutate(id);
    }
    const cols2 = formulationColumns(onDelete2);

    const { data: data2, isLoading: isLoading2 } = useQuery(
        ["product-formulation", id],
        async () => {
            if (!id) return [] as any[];
            const res = await api.get(`/bom/product-items/product/${id}`);
            return res.data.payload ?? [];
        },
        {
            enabled: !!id,
        }
    );

    // Load selectable options for inline add (all item types)
    const [rawOptions, setRawOptions] = useState<Array<{ value: string; label: string }>>([]);
    const [packingOptions, setPackingOptions] = useState<Array<{ value: string; label: string }>>([]);
    const [internalConsumablesOptions, setInternalConsumablesOptions] = useState<Array<{ value: string; label: string }>>([]);
    const [subAssemblyOptions, setSubAssemblyOptions] = useState<Array<{ value: string; label: string }>>([]);
    const [semiFurnishedOptions, setSemiFurnishedOptions] = useState<Array<{ value: string; label: string }>>([]);
    
    useEffect(() => {
        async function fetchOptions() {
            const [rm, pm, ic, sa, sf] = await Promise.all([
                api.get(`/item-master?item_type=1`), // Raw Materials
                api.get(`/item-master?item_type=2`), // Packing Materials
                api.get(`/item-master?item_type=3`), // Internal Consumables
                api.get(`/item-master?item_type=4`), // Sub Assembly Goods
                api.get(`/item-master?item_type=6`), // Semi Furnished Goods
            ]);
            const mapToOpt = (arr: any[]) => (arr || []).map((x: any) => ({ value: String(x.item_id ?? x.id), label: String(x.item_name ?? x.name ?? "") }));
            setRawOptions(mapToOpt(rm.data.payload ?? []));
            setPackingOptions(mapToOpt(pm.data.payload ?? []));
            setInternalConsumablesOptions(mapToOpt(ic.data.payload ?? []));
            setSubAssemblyOptions(mapToOpt(sa.data.payload ?? []));
            setSemiFurnishedOptions(mapToOpt(sf.data.payload ?? []));
        }
        fetchOptions();
    }, []);

    const handleInlineAdd = async (selectedId: string, quantity: number) => {
        if (!id) return;
        await api.post(`/bom/product-items`, {
            name: "",
            quantitly_in_product: quantity,
            item_master_id: Number(id),
            rm_pm_item_id: Number(selectedId),
            allocated_status: "Allocated",
        });
        queryClient.invalidateQueries(["product-formulation", id]);
    };
    useEffect(() => {
        async function fetchItem() {
            try {
                setLoading(true);
                const data = await getFinishedGoodsById(id!);
                if (!data) {
                    setError("Item not found");
                } else {
                    // Map backend fields to frontend expected fields
                    setItem({
                        ...data,
                        id: data.item_id ?? data.id,
                        code: data.item_code ?? data.code ?? '-',
                        name: data.item_name ?? data.name ?? '-',
                        category: data.item_category ?? data.category ?? '-',
                        hsn_code: data.hsn_code ?? data.hsn_sac_code ?? '-',
                        pack_size: typeof data.pack_size === 'object' && data.pack_size !== null
                            ? data.pack_size
                            : (typeof data.pack_size === 'string' ? { size_description: data.pack_size, uom: '' } : undefined)
                    });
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
                    <div className="w-8 h-8 bg-indigo-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </div>
                    <p className="text-gray-600">Loading finished goods details...</p>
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
                    <p className="text-red-600 font-medium">Finished goods not found</p>
                </div>
            </div>
        );
    }

    const handleDelete = async () => {
        if (!id) return;
        try {
            const deps = await getItemDependencies(id);
            if (deps?.dependencyCount > 0) {
                const confirmCascade = window.confirm(`This item has ${deps.dependencyCount} related inventory records. Deleting will also remove those. Continue?`);
                if (!confirmCascade) return;
                await deleteItem(id, true);
            } else {
                const confirmDelete = window.confirm("Are you sure you want to delete this item?");
                if (!confirmDelete) return;
                await deleteItem(id, false);
            }
            toast.success("Finished good deleted successfully");
            navigate("/item-master/finished-goods");
        } catch (error) {
            toast.error("Failed to delete finished good");
        }
    };

    const handleEdit = () => {
        navigate(`/item-master/finished-goods/edit/${item.id}`);
    };

    const generalFields = [
        { label: "Code", value: item.code },
        { label: "Name", value: item.name },
        { label: "Short Name", value: item.short_name },
        { label: "Unit of Measurement", value: item.unit_of_measurement },
        { label: "Minimum Alert Level", value: item.minimum_alert_level },
        { label: "Category", value: item.category },
        { label: "HSN/SAC Code", value: item.hsn_code },
        { label: "Pack Size", value: item.pack_size ? `${item.pack_size.size_description || '-'} (${item.pack_size.uom || '-'})` : '-' }
    ];

    const costingFields = [
        { label: "Purchase Rate", value: item.purchase_rate },
        { label: "M.R.P", value: item.mrp },
        { label: "G.S.T", value: item.gst },
        { label: "Discount", value: item.discount }
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    Finished Goods Details
                                </h1>
                                <p className="text-gray-600 mt-1">View and manage finished goods information</p>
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
                                onClick={handleEdit} 
                                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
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
                    <div className="bg-gradient-to-r from-gray-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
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
                                        <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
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

                {/* Costing Information Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Costing Information</h2>
                                <p className="text-gray-600 text-sm">Pricing and financial details</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {costingFields.map(({ label, value }, index) => (
                                <div className="space-y-2" key={index}>
                                    <div className="flex items-center space-x-2">
                                        <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                                        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                                    </div>
                                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                                        {value ? `₹${value}` : "-"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Bill of Material Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Bill of Material</h2>
                                <p className="text-gray-600 text-sm">Component materials and formulation details</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <ProductFormulation
                            columns={cols2}
                            data={data2 ?? []}
                            isLoading={isLoading2}
                            addRawOptions={rawOptions}
                            addPackingOptions={packingOptions}
                            addInternalConsumablesOptions={internalConsumablesOptions}
                            addSubAssemblyOptions={subAssemblyOptions}
                            addSemiFurnishedOptions={semiFurnishedOptions}
                            onAddSelected={handleInlineAdd}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
