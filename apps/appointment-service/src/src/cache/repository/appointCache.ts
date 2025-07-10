import { delByKey, getJson, setJson } from '../query';
import { DynamicKey, getDynamicKey } from '../keys';
import { caching } from '../index';
import {
  appointmentType,
  addMillisToCurrentDate,
  getappointmentsType,
} from '@/hrms-server/common';

function getKeyForId(appointmentId: string) {
  const buffer = Buffer.from(appointmentId);
  const hexString = buffer.toString('hex');
  return getDynamicKey(DynamicKey.APPOINTMENT, hexString);
}

function getKeyForDoctorList(doctorId: string, skip: number, limit: number) {
  const buffer = Buffer.from(doctorId);
  const hex = buffer.toString('hex');
  return getDynamicKey(
    DynamicKey.APPOINTMENTS_DOCTOR_LIST,
    `${hex}:${skip}:${limit}`
  );
}

function getKeyForPatientList(patientId: string, skip: number, limit: number) {
  const buffer = Buffer.from(patientId);
  const hex = buffer.toString('hex');
  return getDynamicKey(
    DynamicKey.APPOINTMENTS_PATIENT_LIST,
    `${hex}:${skip}:${limit}`
  );
}

async function save(appointment: appointmentType) {
  return setJson(
    getKeyForId(appointment._id),
    { ...appointment },
    addMillisToCurrentDate(caching.contentCacheDuration)
  );
}

async function fetchById(appointmentId: string) {
  return getJson<appointmentType>(getKeyForId(appointmentId));
}
async function deleteById(appointmentId: string) {
  const key = getKeyForId(appointmentId);
  return delByKey(key);
}
async function saveDoctorAppointments(
  doctorId: string,
  data: getappointmentsType,
  skip: number,
  limit: number
) {
  const key = getKeyForDoctorList(doctorId, skip, limit);
  return setJson(
    key,
    data,
    addMillisToCurrentDate(60000) 
  );
}

async function fetchDoctorAppointments(
  doctorId: string,
  skip: number,
  limit: number
) {
  const key = getKeyForDoctorList(doctorId, skip, limit);
  return getJson<getappointmentsType>(key);
}

async function savePatientAppointments(
  patientId: string,
  data: getappointmentsType,
  skip: number,
  limit: number
) {
  const key = getKeyForPatientList(patientId, skip, limit);
  return setJson(
    key,
    data,
    addMillisToCurrentDate(60000) // 1 minute cache
  );
}

async function fetchPatientAppointments(
  patientId: string,
  skip: number,
  limit: number
) {
  const key = getKeyForPatientList(patientId, skip, limit);
  return getJson<getappointmentsType>(key);
}

export default {
  save,
  fetchById,
  deleteById,
  saveDoctorAppointments,
  savePatientAppointments,
  fetchDoctorAppointments,
  fetchPatientAppointments,
};
