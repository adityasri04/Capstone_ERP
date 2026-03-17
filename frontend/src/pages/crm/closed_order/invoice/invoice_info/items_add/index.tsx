import AddInvoiceItemForm from "@/components/forms/crm_invoice_items";

export default function AddInvoiceItems() {
    function handleSubmit(data: { item_name: string; hsn_code: string; quantity: number; rate: number; unit?: string; amount?: number; sgst?: number; sgst_amount?: number; cgst?: number; cgst_amount?: number; igst?: number; igst_amount?: number; grand_total?: number; }) {
        // Map the incoming data to your expected structure if needed
        const mappedData = {
            description: data.item_name,
            hsnCode: data.hsn_code,
            quantity: data.quantity,
            rate: data.rate,
            totalAmount: data.amount,
            taxableAmount: undefined, // Map if available
            SGST: data.sgst,
            CGST: data.cgst,
            IGST: data.igst,
            grandTotal: data.grand_total,
        };
        // Use mappedData as needed
        console.log(mappedData);
    }

    return(
            <div className="p-8">
                <h1 className="text-3xl">Add Items</h1>
                <hr className="my-6" />
                <AddInvoiceItemForm
                  onSubmit={handleSubmit}
                />
            </div>
        )
}
