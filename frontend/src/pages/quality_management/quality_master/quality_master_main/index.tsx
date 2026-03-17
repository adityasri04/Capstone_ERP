import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { qualityMasterTable as QualityMasterTable } from "@/components/tables/qualityMasterMainTable";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getAllQualityMaster, deleteQualityMaster } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function QualityMasterMain() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    // Fetch quality master data from backend
    const { data, isLoading, error } = useQuery(
        ["quality-master"],
        getAllQualityMaster,
        {
            onError: (err: any) => {
                toast.error(`Failed to fetch quality master data: ${err?.message || 'Unknown error'}`);
            }
        }
    );

    // Delete mutation
    const deleteMutation = useMutation(
        (id: string) => deleteQualityMaster(parseInt(id)),
        {
            onSuccess: () => {
                toast.success("Quality master item deleted successfully");
                queryClient.invalidateQueries(["quality-master"]);
                setDeleteDialogOpen(false);
            },
            onError: (err: any) => {
                toast.error(`Failed to delete quality master item: ${err?.message || 'Unknown error'}`);
            }
        }
    );

    // Handle edit button click
    function onEdit(id: string): void {
        navigate(`/quality-management/quality-master/edit/${id}`);
    }

    // Handle delete confirmation
    function onDelete(id: string): void {
        setDeleteId(id);
        setDeleteDialogOpen(true);
    }

    // Handle delete confirmation
    function confirmDelete() {
        if (deleteId) {
            deleteMutation.mutate(deleteId);
        }
    }

    // Define columns with action handlers
    const cols = columns(onEdit, onDelete);

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <h1 className="text-3xl font-bold text-gray-700">Quality Master</h1>
                    </div>
                </div>
                <div className="p-8">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
                        <div className="flex flex-col items-center justify-center h-64">
                            <p className="text-red-500">Failed to load quality master data.</p>
                            <Button 
                                onClick={() => queryClient.invalidateQueries(["quality-master"])}
                                className="mt-4"
                            >
                                Retry
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">
                                    Quality Master
                                </h1>
                                <p className="text-gray-600 mt-1">Define and manage quality standards and parameters</p>
                            </div>
                        </div>
                        
                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Standards</div>
                                        <div className="text-xl font-bold text-blue-900">{data?.length ?? 0}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-green-700">Active</div>
                                        <div className="text-xl font-bold text-green-900">{data?.length ?? 0}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        {isLoading ? (
                            <div className="flex justify-center items-center h-64">
                                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                            </div>
                        ) : (
                            <QualityMasterTable
                                columns={cols}
                                onAddItem={() => navigate("add")}
                                addText="Add Quality"
                                data={data || []}
                                isLoading={isLoading}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Deletion</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this quality master item? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button 
                            variant="outline" 
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={deleteMutation.isLoading}
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={deleteMutation.isLoading}
                        >
                            {deleteMutation.isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                "Delete"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}