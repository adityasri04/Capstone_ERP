export interface Contact {
  name: string;
  email: string;
  contact_number: string;
  designation: string;
}

export interface Vendor {
  id(id: any): string;
  vendor_id?: number;
  name_of_company: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  gst_no?: string;
  whatsapp_number?: string;
  email?: string;
  supply_type?: string;
  payment_type?: string;
  approval_status?: 'Pending' | 'Approved' | 'Rejected';
  availability_status?: 'Yes' | 'No';
  rating?: number;
  reason_for_rating?: string;
  blacklist?: 'Yes' | 'No';
  reason_for_blacklisting?: string;
  msme_no?: string;

  licenses?: {
    name: string;
    number: string;
  }[];

  contacts: Contact[];
}