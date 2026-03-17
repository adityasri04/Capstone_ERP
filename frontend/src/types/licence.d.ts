export interface Licence {
  certificate_id: number;
  certificate_name: string;
  certificate_number: number;
  holder_type: 'Vendor' | 'Contractor';
  holder_name: string;
}

// Represents the data coming from the frontend form to add a new licence
export interface LicenceFormData {
  certificate_name: string;
  certificate_number: string;
}
