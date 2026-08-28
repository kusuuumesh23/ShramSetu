export type Gender = 'male' | 'female' | 'transgender' | 'prefer-not';

export type Registration = {
  aadhaar: string;
  name: string;
  hindiName: string;
  dob: string;
  gender: Gender | '';
  state: string;
  district: string;
  mobile: string;
  email: string;
  address1: string;
  address2: string;
  pincode: string;
  occupation: string;
  monthlyIncome: string;
};

export type ECard = {
  cardNumber: string;
  issuedDate: string;
  registration: Registration;
  isMock: true;
  disclaimer: string;
};
