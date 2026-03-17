import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useEffect, useState } from "react";

const DUMMY_SERVICES = [
	{
		id: "1",
		code: "SVC-001",
		name: "Installation",
		category: "Electrical",
		moc: "Manual",
		rate: 1200,
		billing_unit: "Hour",
		quantity_basis: "Per Hour",
		short_description: "Installation of electrical fixtures",
		parameters: [
			{ param_name: "Voltage", ideal_value: "220V" },
			{ param_name: "Current", ideal_value: "10A" },
		],
		scope_of_work: "Site survey, mounting, wiring, testing",
		notes: "Ensure power is isolated before work",
		default_terms: "Payment within 30 days",
		status: true,
	},
	{
		id: "2",
		code: "SVC-002",
		name: "Repair",
		category: "Mechanical",
		moc: "Semi-Auto",
		rate: 800,
		billing_unit: "Hour",
		quantity_basis: "Per Hour",
		short_description: "General repair work",
		parameters: [{ param_name: "Spare Parts", ideal_value: "As required" }],
		scope_of_work: "Troubleshoot and replace faulty parts",
		notes: "Spare parts billed separately",
		default_terms: "50% advance",
		status: true,
	},
];

export default function ServiceInfo() {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [svc, setSvc] = useState<any | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		// Static demo: load from dummy list
		setLoading(true);
		const found = DUMMY_SERVICES.find((s) => String(s.id) === String(id)) || DUMMY_SERVICES[0];
		setSvc(found);
		setLoading(false);
	}, [id]);

	const handleEdit = () => {
		if (!svc) return;
		navigate(`/item-master/services/edit/${svc.id}`);
	};

	const handleDelete = () => {
		if (!svc) return;
		if (!window.confirm("Are you sure you want to delete this service?")) return;
		toast.success("Service deleted (demo)");
		navigate('/item-master/services');
	};

	if (loading) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<div className="w-8 h-8 bg-indigo-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
						<svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
						</svg>
					</div>
					<p className="text-gray-600">Loading service details...</p>
				</div>
			</div>
		);
	}

	if (!svc) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<div className="w-8 h-8 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
						<svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
						</svg>
					</div>
					<p className="text-red-600 font-medium">Service not found</p>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Header */}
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
								<h1 className="text-3xl font-bold text-gray-900">Service Details</h1>
								<p className="text-gray-600 mt-1">View and manage service information</p>
							</div>
						</div>
						<div className="flex space-x-3">
							<button onClick={() => toast.success('Export (demo)')} className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center space-x-2">
								<span>Export</span>
							</button>
							<button onClick={handleEdit} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center space-x-2">Edit</button>
							<button onClick={handleDelete} className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 flex items-center space-x-2">Delete</button>
						</div>
					</div>
				</div>
			</div>

			{/* Content */}
			<div className="p-8 space-y-6">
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
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Service Code</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.code || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Service Name</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.name || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Category</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.category || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">MOC</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.moc || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Rate</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.rate ? `₹${svc.rate}` : '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Billing Unit</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.billing_unit || '-'}</p>
							</div>
							<div className="md:col-span-2 lg:col-span-1">
								<h3 className="text-sm font-semibold text-gray-700">Quantity Basis</h3>
								<p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.quantity_basis || '-'}</p>
							</div>
							<div className="md:col-span-2 lg:col-span-3">
								<h3 className="text-sm font-semibold text-gray-700">Short Description</h3>
								<p className="text-lg text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.short_description || '-'}</p>
							</div>
						</div>
					</div>
				</div>

				{/* Parameters */}
				<div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
					<div className="bg-gradient-to-r from-gray-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
						<div className="flex items-center space-x-3">
							<div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
								<svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
								</svg>
							</div>
							<div>
								<h2 className="text-xl font-semibold text-gray-900">Service Parameters</h2>
								<p className="text-gray-600 text-sm">Measured parameters and ideal values</p>
							</div>
						</div>
					</div>
					<div className="p-8">
						<div className="grid grid-cols-1 gap-4">
							{svc.parameters && svc.parameters.length > 0 ? (
								svc.parameters.map((p: any, idx: number) => (
									<div key={idx} className="flex justify-between items-center border rounded p-4 bg-gray-50">
										<div>
											<div className="text-sm text-gray-600">{p.param_name || '-'}</div>
											<div className="text-lg font-medium text-gray-900">{p.ideal_value || '-'}</div>
										</div>
										<div className="text-sm text-gray-500">#{idx + 1}</div>
									</div>
								))
							) : (
								<div className="text-gray-500">No parameters defined</div>
							)}
						</div>
					</div>
				</div>

				{/* Scope / Notes / Terms / Status */}
				<div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
					<div className="p-8">
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Scope of Work</h3>
								<p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.scope_of_work || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Notes / Special Instructions</h3>
								<p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.notes || '-'}</p>
							</div>
							<div className="md:col-span-2">
								<h3 className="text-sm font-semibold text-gray-700">Default Terms & Conditions</h3>
								<p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{svc.default_terms || '-'}</p>
							</div>
							<div>
								<h3 className="text-sm font-semibold text-gray-700">Status</h3>
								<p className={`text-lg font-medium px-4 py-3 rounded-lg border ${svc.status ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>{svc.status ? 'Active' : 'Inactive'}</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

