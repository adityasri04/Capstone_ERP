import { BOMMasterTable } from "@/components/tables/bomMasterTable";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function BomMasterMain() {
    const navigate = useNavigate();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Static dummy data for BOM Master
    useEffect(() => {
        setLoading(true);
        const dummy = [
            { id: 'BM-001', name: 'Master BOM A' },
            { id: 'BM-002', name: 'Master BOM B' },
            { id: 'BM-003', name: 'Master BOM C' },
            { id: 'BM-004', name: 'Master BOM D' },
        ];
        setTimeout(() => {
            setData(dummy);
            setLoading(false);
        }, 300);
    }, []);

    function onEdit(id: string): void {
        navigate(`/planning/bom_master/edit/${id}`);
    }

    function onDelete(id: string): void {
        setData((prev) => prev.filter((d) => d.id !== id));
    }

    const cols = [
        { header: 'Id', accessorKey: 'id' },
        { header: 'Name', accessorKey: 'name' },
    ];

    const total = data.length;

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">BOM Master</h1>
                                <p className="text-gray-600 mt-1">Master list for BOM definitions</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Masters</div>
                                        <div className="text-xl font-bold text-blue-900">{total}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        <BOMMasterTable
                            columns={cols}
                            data={data}
                            onDelete={onDelete}
                            isLoading={loading}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
