import {
  type AdmissionFormInput,
  GENDER_LABELS,
  HEARD_FROM_LABELS,
  RELATIONSHIP_LABELS,
} from "@/lib/validation/admission";

export const oneLine = (value: string): string => value.replace(/[\r\n]+/g, " ").trim();

const dash = (value: string) => (value.trim() === "" ? "-" : value.trim());

export function buildSchoolNotification(args: {
  data: AdmissionFormInput;
  phone: string;
  reference: string;
  schoolName: string;
  inboxUrl: string;
}) {
  const { data, phone, reference, schoolName, inboxUrl } = args;

  const subject = oneLine(
    `New admission enquiry ${reference}: ${data.studentName} (${data.classApplying})`,
  );
  const text = [
    `A new admission enquiry was submitted on the ${schoolName} website.`,
    "",
    `Reference: ${reference}`,
    "",
    "STUDENT",
    `Name: ${data.studentName}`,
    `Date of birth: ${data.dateOfBirth}`,
    `Gender: ${GENDER_LABELS[data.gender]}`,
    "",
    "PARENT / GUARDIAN",
    `Name: ${data.guardianName} (${RELATIONSHIP_LABELS[data.relationship]})`,
    `Mobile: ${phone}`,
    `Email: ${dash(data.guardianEmail)}`,
    `Occupation: ${dash(data.guardianOccupation)}`,
    `Address: ${data.address}`,
    "",
    "EDUCATION",
    `Class applying for: ${data.classApplying}`,
    `Session: ${data.session}`,
    `Previous school: ${dash(data.previousSchool)}`,
    `Last class attended: ${dash(data.lastClass)}`,
    `Heard about us from: ${HEARD_FROM_LABELS[data.heardFrom] === HEARD_FROM_LABELS[""] ? "-" : HEARD_FROM_LABELS[data.heardFrom]}`,
    `Notes: ${dash(data.notes)}`,
    "",
    `Open the inbox: ${inboxUrl}`,
  ].join("\n");

  return { subject, text };
}

export function buildParentConfirmation(args: {
  data: AdmissionFormInput;
  phone: string;
  reference: string;
  schoolName: string;
}) {
  const { data, phone, reference, schoolName } = args;

  const subject = oneLine(`We received your admission enquiry (${reference})`);
  const text = [
    `Dear ${oneLine(data.guardianName)},`,
    "",
    `Thank you for your interest in ${schoolName}. We have received the admission enquiry for ${oneLine(data.studentName)}.`,
    "",
    `Reference number: ${reference}`,
    `Class: ${data.classApplying}`,
    `Session: ${data.session}`,
    "",
    `Our admissions team will contact you on ${phone} soon. Please keep your reference number handy.`,
    "",
    `Warm regards,`,
    schoolName,
  ].join("\n");

  return { subject, text };
}
