import { Link, useParams, useNavigate } from "react-router-dom";
import { 
  Package, 
  Box, 
  ShoppingBag, 
  Boxes,
  Layers,
  Wrench,
  Cog,
  PackageCheck,
  ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface CategoryCard {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  hoverColor: string;
}

export default function ClosedAddItems() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const categories: CategoryCard[] = [
    {
      id: "1",
      name: "Raw Material",
      icon: <Package className="w-8 h-8" />,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      hoverColor: "hover:bg-blue-50",
    },
    {
      id: "7",
      name: "Packing Material",
      icon: <Box className="w-8 h-8" />,
      color: "text-green-600",
      bgColor: "bg-green-100",
      hoverColor: "hover:bg-green-50",
    },
    {
      id: "5",
      name: "Finished Goods",
      icon: <PackageCheck className="w-8 h-8" />,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      hoverColor: "hover:bg-purple-50",
    },
    {
      id: "8",
      name: "Packed Goods",
      icon: <ShoppingBag className="w-8 h-8" />,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
      hoverColor: "hover:bg-orange-50",
    },
    {
      id: "2",
      name: "Standard Goods",
      icon: <Boxes className="w-8 h-8" />,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
      hoverColor: "hover:bg-indigo-50",
    },
    {
      id: "3",
      name: "Internal Consumables",
      icon: <Wrench className="w-8 h-8" />,
      color: "text-red-600",
      bgColor: "bg-red-100",
      hoverColor: "hover:bg-red-50",
    },
    {
      id: "4",
      name: "Sub Assembly Goods",
      icon: <Cog className="w-8 h-8" />,
      color: "text-teal-600",
      bgColor: "bg-teal-100",
      hoverColor: "hover:bg-teal-50",
    },
    {
      id: "6",
      name: "Semi Furnished Goods",
      icon: <Layers className="w-8 h-8" />,
      color: "text-pink-600",
      bgColor: "bg-pink-100",
      hoverColor: "hover:bg-pink-50",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/crm/closed-order/information/${id}`)}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Select Item Category</h1>
              <p className="text-gray-600 mt-1">Choose a category to add items to closed order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Card Header */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <Boxes className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Available Categories</h3>
                  <p className="text-sm text-gray-600">Select from 8 different item categories</p>
                </div>
              </div>
            </div>

            {/* Categories Grid */}
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/crm/closed-order/information/${id}/add-item-from-master/${category.id}`}
                    className={`group relative border-2 border-gray-200 rounded-xl p-6 transition-all duration-200 ${category.hoverColor} hover:border-gray-300 hover:shadow-lg`}
                  >
                    {/* Icon Container */}
                    <div className="flex flex-col items-center space-y-4">
                      <div className={`w-16 h-16 ${category.bgColor} rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110`}>
                        <div className={category.color}>
                          {category.icon}
                        </div>
                      </div>
                      
                      {/* Category Name */}
                      <div className="text-center">
                        <h3 className="text-base font-semibold text-gray-900 group-hover:text-gray-700">
                          {category.name}
                        </h3>
                      </div>
                    </div>

                    {/* Hover Arrow */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="w-6 h-6 bg-gray-900 rounded-full flex items-center justify-center">
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}