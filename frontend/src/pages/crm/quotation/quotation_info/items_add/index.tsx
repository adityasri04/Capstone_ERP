import { Link } from "react-router-dom";

export default function QuotationAddItems() {
  const itemCategories = [
    { name: "Raw Material", path: "/item-master/raw-material/add", icon: "🔨", color: "from-blue-500 to-indigo-600" },
    { name: "Packing Material", path: "/item-master/packing-material/add", icon: "📦", color: "from-green-500 to-emerald-600" },
    { name: "Finished Goods", path: "/item-master/finished-goods/add", icon: "✨", color: "from-purple-500 to-pink-600" },
    { name: "Packed Goods", path: "/item-master/packed-goods/add", icon: "📮", color: "from-orange-500 to-red-600" },
    { name: "Standard Goods", path: "/item-master/standard-goods/add", icon: "⭐", color: "from-yellow-500 to-orange-600" },
    { name: "Internal Consumables", path: "/item-master/internal-consumables/add", icon: "🔧", color: "from-cyan-500 to-blue-600" },
    { name: "Sub Assembly Goods", path: "/item-master/sub-assembly-goods/add", icon: "🔩", color: "from-indigo-500 to-purple-600" },
    { name: "Semi Furnished Goods", path: "/item-master/semi-furnished-goods/add", icon: "🏗️", color: "from-teal-500 to-green-600" },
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
                Add Items to Item Master
              </h1>
              <p className="text-gray-600 mt-1">Choose a category to add new items</p>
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
                <p className="text-gray-600 text-sm">Select a category to create a new item</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {itemCategories.map((category) => (
                <Link 
                  key={category.path}
                  to={category.path} 
                  className="group relative overflow-hidden rounded-xl border-2 border-gray-200 bg-white p-6 hover:border-transparent hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${category.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-white/20 transition-colors duration-300">
                        <span className="text-2xl">{category.icon}</span>
                      </div>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 group-hover:text-white transition-colors duration-300 mb-2">
                      {category.name}
                    </h3>
                    
                    <p className="text-sm text-gray-600 group-hover:text-white/90 transition-colors duration-300 mb-4">
                      Add new {category.name.toLowerCase()} items
                    </p>
                    
                    <div className="flex items-center text-sm font-medium text-blue-600 group-hover:text-white transition-colors duration-300">
                      <span>Add Item</span>
                      <svg className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                  
                  <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-150 transition-transform duration-500"></div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}