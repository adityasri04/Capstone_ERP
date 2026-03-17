# Enhanced Forms Documentation

This document explains how to use the enhanced form components that properly fetch and display all relevant information from the backend.

## Overview

The enhanced forms provide:
- **Complete data fetching**: All relevant data is fetched from the backend
- **Error handling**: Proper error states and user feedback
- **Loading states**: Clear loading indicators
- **Data validation**: Client-side and server-side validation
- **Edit mode support**: Forms can be used for both creating and editing entries

## GenericUsedForm

A reusable form component for creating and editing "used" inventory entries.

### Usage

```tsx
import GenericUsedForm from "@/components/forms/GenericUsedForm";

// For adding new entries
export default function AddUsedEntry() {
  return (
    <GenericUsedForm
      itemTypeId={8} // Packed Goods
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
    />
  );
}

// For editing existing entries
export default function EditUsedEntry() {
  return (
    <GenericUsedForm
      itemTypeId={8} // Packed Goods
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
      isEdit={true}
    />
  );
}
```

### Props

- `itemTypeId` (number): The item type ID (1=Raw Material, 2=Standard Goods, etc.)
- `itemTypeName` (string): Display name for the item type
- `redirectPath` (string): Path to redirect after successful submission
- `isEdit` (boolean, optional): Whether this is an edit form
- `onCancel` (function, optional): Custom cancel handler
- `defaultValues` (object, optional): Default form values

### Features

- **Automatic data fetching**: Fetches available items, batch numbers, and related data
- **Real-time validation**: Validates quantities against available stock
- **Batch number selection**: Dynamically loads batch numbers for selected items
- **Stock tracking**: Shows total inward, used, and available quantities
- **Error recovery**: Retry functionality for failed data fetches

## GenericInwardForm

A reusable form component for creating and editing "inward" inventory entries.

### Usage

```tsx
import GenericInwardForm from "@/components/forms/GenericInwardForm";

// For adding new entries
export default function AddInwardEntry() {
  return (
    <GenericInwardForm
      itemTypeId={8} // Packed Goods
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
    />
  );
}

// For editing existing entries
export default function EditInwardEntry() {
  return (
    <GenericInwardForm
      itemTypeId={8} // Packed Goods
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
      isEdit={true}
    />
  );
}
```

### Props

- `itemTypeId` (number): The item type ID
- `itemTypeName` (string): Display name for the item type
- `redirectPath` (string): Path to redirect after successful submission
- `isEdit` (boolean, optional): Whether this is an edit form
- `onCancel` (function, optional): Custom cancel handler
- `defaultValues` (object, optional): Default form values

### Features

- **Complete form data**: Fetches items, locations, and suppliers
- **Item details display**: Shows selected item information
- **Supplier and location selection**: Dropdown menus with fetched data
- **Batch number management**: Supplier and self batch number fields
- **Financial data**: MRP, GST, discount, and purchase value fields
- **Date handling**: Proper date input with validation

## Enhanced API Functions

The following enhanced API functions are available in `@/lib/api`:

### `getFormData(itemTypeId: number)`
Fetches all related data for forms in parallel:
- Items of the specified type
- All locations
- All vendors/suppliers

### `getInventoryData(itemTypeId: number)`
Fetches all inventory data for a specific type:
- Inward entries
- Used entries

### `getInventoryEntryById(id: string | number, itemTypeId: number)`
Fetches a specific inventory entry with all details.

### `getVendorWithDetails(id: string | number)`
Fetches vendor with all related data:
- Vendor details
- Quotations
- Items
- Licences

### `getUserWithDetails(id: string | number)`
Fetches user with all related data:
- User details
- Roles
- Locations

### `getLocationWithDetails(id: string | number)`
Fetches location with all related data:
- Location details
- Available managers

### `getCustomerWithDetails(id: string | number)`
Fetches customer with all related data:
- Customer details
- Orders
- History

### `getContractorWithDetails(id: string | number)`
Fetches contractor with all related data:
- Contractor details
- Licences
- History

### `getSettingsData()`
Fetches all settings data:
- Company details
- Bank details
- Roles
- Locations
- Users

### `getDashboardData()`
Fetches all dashboard data:
- Inventory summary
- Vendor summary
- Customer summary
- Contractor summary

## Best Practices

### 1. Use Enhanced API Functions
Always use the enhanced API functions that fetch all related data in parallel:

```tsx
// ❌ Don't do this
const [items, locations, vendors] = await Promise.all([
  api.get("/item-master"),
  api.get("/locations"),
  api.get("/vendors")
]);

// ✅ Do this instead
const formData = await getFormData(itemTypeId);
```

### 2. Handle Loading and Error States
Always provide loading and error states for better UX:

```tsx
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

// Show loading state
if (loading) {
  return <LoadingSpinner />;
}

// Show error state
if (error) {
  return <ErrorMessage error={error} onRetry={fetchData} />;
}
```

### 3. Use Generic Forms
Use the generic forms instead of creating custom forms for each item type:

```tsx
// ❌ Don't create custom forms for each type
<RawMaterialUsedForm />
<PackedGoodsUsedForm />
<StandardGoodsUsedForm />

// ✅ Use generic forms
<GenericUsedForm itemTypeId={1} itemTypeName="Raw Material" />
<GenericUsedForm itemTypeId={8} itemTypeName="Packed Goods" />
<GenericUsedForm itemTypeId={2} itemTypeName="Standard Goods" />
```

### 4. Proper Data Validation
Always validate data on both client and server side:

```tsx
// Client-side validation
const quantity = parseFloat(data.quantity);
if (isNaN(quantity) || quantity <= 0) {
  toast.error("Please enter a valid quantity");
  return;
}

// Check against available stock
if (selectedItem.available && quantity > selectedItem.available) {
  toast.error(`Quantity exceeds available stock (${selectedItem.available})`);
  return;
}
```

### 5. Consistent Error Handling
Use consistent error handling patterns:

```tsx
try {
  const data = await apiCall();
  // Handle success
} catch (error) {
  console.error("Error:", error);
  toast.error("Failed to fetch data");
  setError("Failed to fetch data");
}
```

## Item Type IDs

Use the correct item type IDs when working with forms:

- `1`: Raw Material
- `2`: Standard Goods
- `3`: Internal Consumables
- `4`: Sub Assembly Goods
- `5`: Finished Goods
- `6`: Semi Furnished Goods
- `7`: Packing Material
- `8`: Packed Goods

## Migration Guide

To migrate existing forms to use the enhanced components:

1. **Replace custom forms with generic forms**
2. **Update API calls to use enhanced functions**
3. **Add proper loading and error states**
4. **Test edit functionality**
5. **Verify data validation**

Example migration:

```tsx
// Before
export default function PackedGoodsUsedAdd() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Custom data fetching logic
  }, []);
  
  return (
    <CustomUsedForm items={items} loading={loading} />
  );
}

// After
export default function PackedGoodsUsedAdd() {
  return (
    <GenericUsedForm
      itemTypeId={8}
      itemTypeName="Packed Goods"
      redirectPath="/inventory-stock/packed-goods"
    />
  );
}
```

This approach ensures that all relevant information is properly fetched and displayed from the backend in all frontend forms. 