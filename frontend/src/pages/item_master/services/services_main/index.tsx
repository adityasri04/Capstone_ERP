import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { ServiceTable } from "@/components/tables/serviceTable";
import { useState } from "react";

const DUMMY_SERVICES = [
	{ id: "1", code: "SVC-001", service: "Installation", category: "Electrical", moc: "Manual", rate: 1200, unit: "Hour" },
	{ id: "2", code: "SVC-002", service: "Repair", category: "Mechanical", moc: "Semi-Auto", rate: 800, unit: "Hour" },
	{ id: "3", code: "SVC-003", service: "Consultation", category: "Advisory", moc: "Manual", rate: 1500, unit: "Hour" },
	{ id: "4", code: "SVC-004", service: "Calibration", category: "Quality", moc: "Auto", rate: 600, unit: "Each" },
	{ id: "5", code: "SVC-005", service: "Maintenance", category: "Preventive", moc: "Manual", rate: 1000, unit: "Day" },
];

export default function ServicesMain() {
	const navigate = useNavigate();
	const [data, setData] = useState(DUMMY_SERVICES);

	const onEdit = (id: string) => {
		// navigate to edit page (static demo)
		navigate(`/item-master/services/edit/${id}`);
	};

	const onDelete = (id: string) => {
		if (!window.confirm("Are you sure you want to delete this service?")) return;
		setData((prev) => prev.filter((d) => String(d.id) !== String(id)));
	};

	const cols = columns(onEdit, onDelete);

	return (
		<div className="min-h-screen bg-gray-50">
			<div className="bg-white border-b border-gray-200 shadow-sm">
				<div className="px-8 py-6">
					<div className="flex items-center justify-between">
						<div className="flex items-center space-x-4">
							<div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
								<svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
								</svg>
							</div>
							<div>
								<h1 className="text-3xl font-bold text-gray-900">Service Master</h1>
								<p className="text-gray-600 mt-1">Manage service definitions and rates</p>
							</div>
						</div>
						<div>
							<button onClick={() => navigate('/item-master/services/add')} className="px-4 py-2 bg-indigo-600 text-white rounded">Add Service</button>
						</div>
					</div>
				</div>
			</div>

			<div className="p-8">
				<div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
					<div className="p-6">
						<ServiceTable columns={cols} data={data} addText="Add Service" onAddItem={() => navigate('/item-master/services/add')} />
					</div>
				</div>
			</div>
		</div>
	);
}

