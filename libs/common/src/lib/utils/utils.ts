import moment from 'moment';

export function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not defined`);
  }
  return value;
}
export function addMillisToCurrentDate(millis: number) {
  return moment().add(millis, 'ms').toDate();
}