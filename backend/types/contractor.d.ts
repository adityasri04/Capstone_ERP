
export interface Contractor {
  contractor_id?: number;
  contractor_name: string;
  type_of_contractor?: string;
  contact_person?: string;
  contact_no?: string;
  email_id?: string;
  address?: string;
  contract_number?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  work?: string;
  payment_terms?: string;
  rate?: number;
  bank_details_id?: number;
  approve_contractor?: 'Yes' | 'No';
}

export interface ContractorFormData extends Contractor {
  bank_name?: string;
  bank_account_number?: string;
  ifsc_swift_code?: string;
}

export interface ContractorHistory {
    id?: number;
    contractor_id: number;
    work?: string;
    uom?: string;
    rate_of_work?: number;
    total_price?: number;
    contract_start_date?: string;
    contract_end_date?: string;
    status?: 'In Process' | 'Pending' | 'Completed';
}
