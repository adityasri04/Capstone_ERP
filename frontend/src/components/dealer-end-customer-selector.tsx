import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "react-query";
import { Label } from "./ui/label";
import { AutoComplete, Option } from "./autocomplete";
import { getCustomers, createEndCustomer, getEndCustomersByDealer, getEndCustomersByCustomerName } from "@/lib/api";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { toast } from "sonner";
import { UserPlus, Loader2 } from "lucide-react";

interface EndCustomerSelectorProps {
  endCustomerValue?: string;
  onEndCustomerChange: (endCustomerName: string) => void;
  endCustomerError?: string;
  endCustomerRequired?: boolean;
  disabled?: boolean;
  /**
   * The customer name from the form (to check if it's a dealer)
   */
  customerName?: string;
}

export function DealerEndCustomerSelector({
  endCustomerValue,
  onEndCustomerChange,
  endCustomerError,
  endCustomerRequired = false,
  disabled = false,
  customerName,
}: EndCustomerSelectorProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newEndCustomerName, setNewEndCustomerName] = useState("");
  const [selectedDealer, setSelectedDealer] = useState<string>("");
  const queryClient = useQueryClient();

  // Fetch all customers
  const { data: customers = [], isLoading: isLoadingCustomers } = useQuery(
    ["customers"],
    () => getCustomers("customer"),
    {
      enabled: !disabled,
    }
  );

  // Fetch all dealers
  const { data: dealers = [], isLoading: isLoadingDealers } = useQuery(
    ["dealers"],
    () => getCustomers("dealer"),
    {
      enabled: !disabled,
    }
  );

  // Check if the current customer is a dealer
  const isCurrentCustomerDealer = useMemo(() => {
    if (!customerName) return false;
    // Check if customer name exists in dealers list
    return dealers.some((d: any) => d.name === customerName);
  }, [customerName, dealers]);

  // Fetch end customers from dealer_end_customers table (if customer is a dealer)
  const { data: dealerEndCustomers = [], isLoading: isLoadingDealerEndCustomers } = useQuery(
    ["endCustomersByDealer", customerName],
    () => {
      if (!customerName) return [];
      return getEndCustomersByDealer(customerName);
    },
    {
      enabled: !!customerName && !disabled,
      retry: false,
    }
  );

  // Fetch end customers from previous records (enquiries, quotations, sales orders)
  const { data: historicalEndCustomers = [], isLoading: isLoadingHistoricalEndCustomers } = useQuery(
    ["endCustomersByCustomerName", customerName],
    () => {
      if (!customerName) return [];
      return getEndCustomersByCustomerName(customerName);
    },
    {
      enabled: !!customerName && !disabled,
      retry: false,
    }
  );

  // Note: We no longer fetch all end customers since we only show dealer-specific ones

  // Combine options: Show end customers from both dealer_end_customers table and historical records
  const allOptions = useMemo(() => {
    if (!customerName) return [];

    // Combine end customers from both sources
    const dealerEndCustomerNames = dealerEndCustomers.map((ec: any) => ec.end_customer_name);
    const historicalEndCustomerNames = historicalEndCustomers.map((ec: any) => ec.end_customer_name);
    
    // Get unique end customer names
    const uniqueEndCustomerNames = Array.from(
      new Set([...dealerEndCustomerNames, ...historicalEndCustomerNames])
    );

    if (uniqueEndCustomerNames.length === 0) return [];

    const endCustomersToUse = uniqueEndCustomerNames.map((name: string) => ({ 
      name, 
      type: "End Customer" 
    }));

    // Filter based on search query if provided
    if (searchQuery.trim().length > 0) {
      const query = searchQuery.toLowerCase();
      return endCustomersToUse
        .filter((option: { name: string; type: string }) => option.name.toLowerCase().includes(query))
        .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name))
        .map((option: { name: string; type: string }) => ({
          label: `${option.name} (${option.type})`,
          value: option.name,
          original: option,
        }));
    }

    // Return all end customers sorted alphabetically
    return endCustomersToUse
      .sort((a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name))
      .map((option: { name: string; type: string }) => ({
        label: `${option.name} (${option.type})`,
        value: option.name,
        original: option,
      }));
  }, [dealerEndCustomers, historicalEndCustomers, searchQuery, customerName]);

  const isLoading = isLoadingCustomers || isLoadingDealers || 
    isLoadingDealerEndCustomers || isLoadingHistoricalEndCustomers;

  // Convert current value to Option format for AutoComplete
  // If the value exists in our options, use that, otherwise create a new option
  const currentValue = useMemo(() => {
    if (!endCustomerValue) return undefined;
    
    // Check if the value exists in our combined options
    const existingOption = allOptions.find((opt: Option) => opt.value === endCustomerValue);
    if (existingOption) {
      return existingOption;
    }
    
    // If not found, create a new option (user typed a new value)
    return {
      label: endCustomerValue,
      value: endCustomerValue,
      original: { name: endCustomerValue, type: "End Customer" },
    };
  }, [endCustomerValue, allOptions]);

  const [dealerSearchQuery, setDealerSearchQuery] = useState("");

  const handleOpenAddDialog = () => {
    // Pre-select dealer if current customer is a dealer
    if (isCurrentCustomerDealer && customerName) {
      setSelectedDealer(customerName);
    } else {
      setSelectedDealer("");
    }
    // Always start with empty search query so all dealers are visible in dropdown
    setDealerSearchQuery("");
    setNewEndCustomerName("");
    setIsAddDialogOpen(true);
  };

  const handleAddEndCustomer = async () => {
    if (!newEndCustomerName.trim()) {
      toast.error("Please enter an end customer name");
      return;
    }

    if (!selectedDealer) {
      toast.error("Please select a dealer");
      return;
    }

    setIsCreating(true);
    try {
      await createEndCustomer(selectedDealer, newEndCustomerName.trim());
      toast.success("End customer added successfully!");
      setIsAddDialogOpen(false);
      setNewEndCustomerName("");
      
      // Invalidate and refetch end customers for the dealer
      queryClient.invalidateQueries(["endCustomersByDealer", selectedDealer]);
      queryClient.invalidateQueries(["allEndCustomers"]);
      
      // Automatically select the newly added end customer
      onEndCustomerChange(newEndCustomerName.trim());
    } catch (error: any) {
      toast.error(error.response?.data?.error || error.message || "Failed to add end customer");
    } finally {
      setIsCreating(false);
    }
  };

  // Prepare dealer options for the dialog - filter based on search query
  const dealerOptions = useMemo(() => {
    const allDealerOptions = dealers.map((d: any) => ({
      label: d.name,
      value: d.name,
      original: d,
    }));

    // If there's a search query, filter dealers
    if (dealerSearchQuery.trim().length > 0) {
      const query = dealerSearchQuery.toLowerCase();
      return allDealerOptions.filter((d: { label: string; }) => 
        d.label.toLowerCase().includes(query)
      );
    }

    // If no search query, show all dealers
    return allDealerOptions;
  }, [dealers, dealerSearchQuery]);

  // Note: We don't need to fetch existing end customers in the dialog
  // since we're showing all customers/dealers for selection

  // Options for End Customer Name field in dialog - show all customers and dealers
  // This allows selecting any customer/dealer to associate as an end customer with the dealer
  const dialogCustomerDealerOptions = useMemo(() => {
    if (!selectedDealer) return [];
    
    const all = [...customers, ...dealers];
    
    if (!newEndCustomerName || newEndCustomerName.length < 1) {
      return all.map((c: any) => ({
        label: `${c.name} (${c.customer_type === 'dealer' ? 'Dealer' : 'Customer'})`,
        value: c.name,
        original: c,
      }));
    }

    const query = newEndCustomerName.toLowerCase();
    return all
      .filter((c: any) => {
        const name = (c.name || "").toLowerCase();
        return name.includes(query);
      })
      .map((c: any) => ({
        label: `${c.name} (${c.customer_type === 'dealer' ? 'Dealer' : 'Customer'})`,
        value: c.name,
        original: c,
      }));
  }, [customers, dealers, newEndCustomerName, selectedDealer]);

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-gray-700 flex items-center">
            <svg className="w-4 h-4 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            End Customer {endCustomerRequired && <span className="text-red-500 ml-1">*</span>}
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenAddDialog}
            disabled={disabled}
            className="h-7 text-xs"
          >
            <UserPlus className="w-3 h-3 mr-1" />
            Add
          </Button>
        </div>
        <AutoComplete
          options={allOptions}
          value={currentValue}
          onValueChange={(selectedOption: Option) => {
            if (selectedOption) {
              onEndCustomerChange(selectedOption.value);
            }
          }}
          onInputChange={(value) => {
            setSearchQuery(value);
            // Update the value as user types (allows free-form entry)
            onEndCustomerChange(value);
          }}
          isLoading={isLoading}
          disabled={disabled}
          placeholder={
            customerName
              ? "Type to search for end customers or click 'Add' to create one..."
              : "Select a dealer as Customer Name first, or click 'Add' to create an end customer"
          }
          emptyMessage={
            customerName
              ? "No end customers found. Click 'Add' to create one."
              : "Select a dealer as Customer Name first"
          }
        />
        {endCustomerError && (
          <p className="text-red-500 text-xs mt-1">{endCustomerError}</p>
        )}
      </div>

      {/* Add End Customer Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add End Customer</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Dealer <span className="text-red-500">*</span>
              </label>
              <AutoComplete
                options={dealerOptions}
                value={
                  // Only show value if user has explicitly selected or typed something
                  // Don't pre-fill with selectedDealer to allow seeing all dealers
                  dealerSearchQuery && dealerSearchQuery !== ""
                    ? { label: dealerSearchQuery, value: dealerSearchQuery }
                    : undefined
                }
                onValueChange={(selectedOption: Option) => {
                  if (selectedOption) {
                    setSelectedDealer(selectedOption.value);
                    setDealerSearchQuery(selectedOption.value);
                  }
                }}
                onInputChange={(value) => {
                  // Update search query to filter dealers
                  setDealerSearchQuery(value);
                }}
                isLoading={isLoadingDealers}
                placeholder={selectedDealer ? `Pre-selected: ${selectedDealer} (type to search or select different dealer)` : "Select or search for a dealer"}
                emptyMessage="No dealers found"
                disabled={isCreating}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                End Customer Name <span className="text-red-500">*</span>
              </label>
              {selectedDealer ? (
                <AutoComplete
                  options={dialogCustomerDealerOptions}
                  value={
                    newEndCustomerName
                      ? { label: newEndCustomerName, value: newEndCustomerName }
                      : undefined
                  }
                  onValueChange={(selectedOption: Option) => {
                    if (selectedOption) {
                      setNewEndCustomerName(selectedOption.value);
                    }
                  }}
                  onInputChange={(value) => {
                    setNewEndCustomerName(value);
                  }}
                  isLoading={isLoadingCustomers || isLoadingDealers}
                  placeholder="Type to search for a customer or dealer, or enter a new name..."
                  emptyMessage="No matches found. You can type a new name."
                  disabled={isCreating}
                />
              ) : (
                <Input
                  value=""
                  disabled
                  placeholder="Select a dealer first"
                  className="bg-gray-50"
                />
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsAddDialogOpen(false);
                setNewEndCustomerName("");
                setSelectedDealer("");
              }}
              disabled={isCreating}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleAddEndCustomer}
              disabled={isCreating || !newEndCustomerName.trim() || !selectedDealer}
            >
              {isCreating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add End Customer"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
