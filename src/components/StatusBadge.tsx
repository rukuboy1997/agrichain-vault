import { AssetStatus, LoanStatus } from "@/store/AppContext";

const ASSET_CONFIG: Record<AssetStatus, { label: string; className: string }> = {
  registered: { label: "Registered", className: "bg-blue-100 text-blue-700" },
  tokenized: { label: "Tokenized", className: "bg-green-100 text-green-700" },
  collateral: { label: "Collateral", className: "bg-orange-100 text-orange-700" },
  released: { label: "Released", className: "bg-gray-100 text-gray-600" },
};

const LOAN_CONFIG: Record<LoanStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-yellow-100 text-yellow-700" },
  funded: { label: "Funded", className: "bg-blue-100 text-blue-700" },
  repaid: { label: "Repaid", className: "bg-green-100 text-green-700" },
  defaulted: { label: "Defaulted", className: "bg-red-100 text-red-700" },
};

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const cfg = ASSET_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

export function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const cfg = LOAN_CONFIG[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}
