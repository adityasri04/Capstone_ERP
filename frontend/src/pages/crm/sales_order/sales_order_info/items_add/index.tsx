import { Link, useParams } from "react-router-dom";

export default function SalesAddItems() {
  const { id } = useParams<{ id: string }>();

  const itemTypes = [
    { 
      name: "Raw Material", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/1`,
      icon: "🏗️",
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    },
    { 
      name: "Packing Material", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/7`,
      icon: "📦",
      color: "from-green-500 to-emerald-600",
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    { 
      name: "Finished Goods", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/5`,
      icon: "✅",
      color: "from-purple-500 to-indigo-600",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200"
    },
    { 
      name: "Packed Goods", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/8`,
      icon: "🎁",
      color: "from-orange-500 to-red-600",
      bgColor: "bg-orange-50",
      borderColor: "border-orange-200"
    },
    { 
      name: "Standard Goods", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/2`,
      icon: "⭐",
      color: "from-yellow-500 to-orange-600",
      bgColor: "bg-yellow-50",
      borderColor: "border-yellow-200"
    },
    { 
      name: "Internal Consumables", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/3`,
      icon: "🔧",
      color: "from-gray-500 to-gray-600",
      bgColor: "bg-gray-50",
      borderColor: "border-gray-200"
    },
    { 
      name: "Sub Assembly Goods", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/4`,
      icon: "🔩",
      color: "from-teal-500 to-cyan-600",
      bgColor: "bg-teal-50",
      borderColor: "border-teal-200"
    },
    { 
      name: "Semi Furnished Goods", 
      path: `/crm/sales-order/information/${id}/add-item-from-master/6`,
      icon: "🏭",
      color: "from-pink-500 to-rose-600",
      bgColor: "bg-pink-50",
      borderColor: "border-pink-200"
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Add Items to Sales Order
              </h1>
              <p className="text-gray-600 mt-1">Select a category to add items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Item Categories</h2>
                <p className="text-gray-600 text-sm">Choose the type of item you want to add</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {itemTypes.map((type, index) => (
                <Link
                  key={index}
                  to={type.path}
                  className={`group relative overflow-hidden rounded-xl border-2 ${type.borderColor} ${type.bgColor} p-6 transition-all duration-300 hover:shadow-2xl hover:scale-105 hover:-translate-y-1`}
                >
                  {/* Gradient Overlay on Hover */}
                  <div className={`absolute inset-0 bg-gradient-to-r ${type.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`}></div>
                  
                  <div className="relative">
                    {/* Icon */}
                    <div className="flex items-center justify-center mb-4">
                      <div className={`w-16 h-16 bg-gradient-to-r ${type.color} rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform duration-300`}>
                        <span className="text-3xl">{type.icon}</span>
                      </div>
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-center font-semibold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition-colors">
                      {type.name}
                    </h3>
                    
                    {/* Arrow Icon */}
                    <div className="flex items-center justify-center">
                      <svg 
                        className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transform group-hover:translate-x-1 transition-all duration-300" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </div>
                  </div>
                  
                  {/* Bottom Border Animation */}
                  <div className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${type.color} transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300`}></div>
                </Link>
              ))}
            </div>
            
            {/* Help Text */}
            <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-blue-900">Quick Tip</p>
                  <p className="text-sm text-blue-700 mt-1">
                    Click on any category card to browse available items. Items from your inventory will be shown with current stock levels and batch information.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}