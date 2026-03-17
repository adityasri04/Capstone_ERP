export interface Vendor {
  vendor_id?: number;
  name_of_company: string;
  contact_person_1_name?: string;
  contact_person_1_mobile?: string;
  contact_person_1_email?: string;
  contact_person_2_name?: string;
  contact_person_2_mobile?: string;
  contact_person_2_email?: string;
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
  contacts?: {
    name?: string;
    email?: string;
    contact_number?: string;
    designation?: string;
    is_primary?: boolean;
  }[];
}