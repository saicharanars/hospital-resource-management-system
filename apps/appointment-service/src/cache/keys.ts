export enum Key {
  APPOINTMENTS_LATEST = 'APPOINTMENTS_LATEST',
  APPOINTMENTS_UPCOMING = 'APPOINTMENTS_UPCOMING',
}

export enum DynamicKey {
  APPOINTMENT = 'APPOINTMENT',
  APPOINTMENTS_DOCTOR_LIST = 'APPOINTMENTS_DOCTOR_LIST',
  APPOINTMENTS_PATIENT_LIST = 'APPOINTMENTS_PATIENT_LIST',
}

export type DynamicKeyType = `${DynamicKey}_${string}`;

export function getDynamicKey(key: DynamicKey, suffix: string): DynamicKeyType {
  return `${key}_${suffix}`;
}