const BYTE_ORDER_MARK = "\uFEFF";
const LINE_BREAK = "\r\n";
const FIELD_SEPARATOR = ",";

export function writeCsvDocument(rows: readonly (readonly string[])[]): string {
  return (
    BYTE_ORDER_MARK +
    rows.map((fields) => fields.map(escapeField).join(FIELD_SEPARATOR)).join(LINE_BREAK) +
    LINE_BREAK
  );
}

function escapeField(field: string): string {
  return /[",\r\n]/.test(field) ? `"${field.replaceAll('"', '""')}"` : field;
}
