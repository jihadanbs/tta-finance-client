const idrFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatIdr(value: number | string): string {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(num)) return "Rp 0";
  return idrFormatter.format(num);
}

export function formatRoleLabel(role: string): string {
  switch (role) {
    case "ob":
      return "OB";
    case "custodian":
      return "Orang Kepercayaan";
    case "hrd":
      return "HRD";
    case "finance":
      return "Finance";
    case "admin":
      return "Super Admin";
    default:
      return role;
  }
}
