const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const asText = (value: unknown): string => (typeof value === "string" ? value : "");

export interface AdmissionDetails {
  studentName: string;
  dateOfBirth: string;
  gender: string;
  guardianName: string;
  relationship: string;
  phone: string;
  email: string;
  occupation: string;
  address: string;
  classApplying: string;
  session: string;
  previousSchool: string;
  lastClass: string;
  heardFrom: string;
}

export function readAdmissionDetails(payload: unknown): AdmissionDetails | null {
  const root = asObject(payload);
  if (!root.student && !root.guardian && !root.education) return null;

  const student = asObject(root.student);
  const guardian = asObject(root.guardian);
  const education = asObject(root.education);

  return {
    studentName: asText(student.name),
    dateOfBirth: asText(student.dateOfBirth),
    gender: asText(student.gender),
    guardianName: asText(guardian.name),
    relationship: asText(guardian.relationship),
    phone: asText(guardian.phone),
    email: asText(guardian.email),
    occupation: asText(guardian.occupation),
    address: asText(guardian.address),
    classApplying: asText(education.classApplying),
    session: asText(education.session),
    previousSchool: asText(education.previousSchool),
    lastClass: asText(education.lastClass),
    heardFrom: asText(education.heardFrom),
  };
}
