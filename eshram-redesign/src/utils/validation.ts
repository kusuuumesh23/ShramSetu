import type { Registration } from '../types/registration';

export const cleanDigits = (value: string) => value.replace(/\D/g, '');
export const isAadhaar = (value: string) => cleanDigits(value).length === 12;
export const isMobile = (value: string) => /^[6-9]\d{9}$/.test(cleanDigits(value));
export const isPincode = (value: string) => /^\d{6}$/.test(cleanDigits(value));

export function ageFromDob(dob: string) {
  if (!dob) return 0;
  const birth = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
  return age;
}

export function validateStep(step: number, data: Registration) {
  const errors: Partial<Record<keyof Registration, string>> = {};
  if (step === 0) {
    if (!isAadhaar(data.aadhaar)) errors.aadhaar = 'Enter 12 digit Aadhaar for demo validation';
    if (data.name.trim().length < 2) errors.name = 'Enter full name';
    const age = ageFromDob(data.dob);
    if (age < 16 || age > 59) errors.dob = 'Age must be between 16 and 59';
    if (!data.gender) errors.gender = 'Select gender';
    if (!data.state) errors.state = 'Select state';
    if (!data.district) errors.district = 'Select district';
  }
  if (step === 1) {
    if (!isMobile(data.mobile)) errors.mobile = 'Enter valid Indian mobile number';
    if (!data.address1.trim()) errors.address1 = 'Enter address';
    if (!isPincode(data.pincode)) errors.pincode = 'Enter 6 digit PIN code';
    if (!data.occupation.trim()) errors.occupation = 'Enter occupation';
  }
  return errors;
}
