/** 132000 → "132,000₮" */
export function formatMnt(value: number | null): string {
  if (value == null) return "Тохиролцоно";
  return `${value.toLocaleString("en-US")}₮`;
}

/** "2027-05-27" → "2027.05.27" */
export function formatDate(iso: string): string {
  return iso.replaceAll("-", ".");
}

/** "72024040" → "7202-4040" */
export function formatPhone(digits: string): string {
  return digits.length === 8 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
}
