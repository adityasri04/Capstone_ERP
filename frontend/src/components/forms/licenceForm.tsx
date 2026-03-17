import { useState } from "react";
import { Award, Hash, X } from "lucide-react";

// This interface now matches the backend's LicenceFormData type
interface LicenceData {
  certificate_name: string;
  certificate_number: string; // Keep as string for the form, backend can parse
}

interface AddLicenceFormProps {
  onSave: (licence: LicenceData) => void;
  onCancel: () => void;
}

export default function AddLicenceForm({ onSave, onCancel }: AddLicenceFormProps) {
  const [licence, setLicence] = useState<LicenceData>({
    certificate_name: "",
    certificate_number: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLicence((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (licence.certificate_name && licence.certificate_number) {
      onSave(licence);
    } else {
      alert("Please fill in all fields");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-violet-600 px-8 py-6 relative">
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-4 right-4 text-white hover:bg-white/20 rounded-full p-2 transition-all duration-200"
        >
          <X size={20} />
        </button>
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Add Licence</h2>
            <p className="text-purple-100 text-sm mt-1">Add a new certificate or licence document</p>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        <div className="space-y-6">
          {/* Licence Name */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <Award className="w-4 h-4 mr-2 text-purple-600" />
              Licence/Certificate Name *
            </label>
            <input
              type="text"
              name="certificate_name"
              value={licence.certificate_name}
              onChange={handleChange}
              className="w-full border-2 border-gray-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 px-4 py-3 rounded-lg transition-all duration-200 outline-none shadow-sm hover:border-purple-400"
              placeholder="e.g. Labour License, ISO Certification"
              required
            />
          </div>

          {/* Licence Number */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700 flex items-center">
              <Hash className="w-4 h-4 mr-2 text-indigo-600" />
              Licence/Certificate Number *
            </label>
            <input
              type="text"
              name="certificate_number"
              value={licence.certificate_number}
              onChange={handleChange}
              className="w-full border-2 border-gray-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 px-4 py-3 rounded-lg transition-all duration-200 outline-none shadow-sm hover:border-indigo-400 font-mono"
              placeholder="e.g. LIC123456, ISO-9001-2015"
              required
            />
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-start space-x-3">
          <svg className="w-5 h-5 text-purple-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div className="text-sm text-purple-800">
            <p className="font-medium">Required Information</p>
            <p className="text-purple-600 mt-1">All fields marked with * are mandatory. Ensure the licence number is accurate.</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-violet-600 text-white rounded-lg hover:from-purple-600 hover:to-violet-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 font-medium flex items-center space-x-2"
          >
            <Award size={18} />
            <span>Save Licence</span>
          </button>
        </div>
      </form>
    </div>
  );
}
