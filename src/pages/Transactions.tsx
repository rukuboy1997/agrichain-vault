import { useApp } from "@/store/AppContext";
import { Wheat, CreditCard, TrendingUp, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";

const TX_ICON: Record<string, { icon: JSX.Element; bg: string }> = {
  asset_registered: { icon: <Wheat size={14} />, bg: "bg-gray-100 text-gray-600" },
  asset_tokenized: { icon: <Wheat size={14} />, bg: "bg-green-100 text-green-600" },
  loan_requested: { icon: <CreditCard size={14} />, bg: "bg-yellow-100 text-yellow-600" },
  loan_funded: { icon: <TrendingUp size={14} />, bg: "bg-blue-100 text-blue-600" },
  loan_repaid: { icon: <CheckCircle size={14} />, bg: "bg-purple-100 text-purple-600" },
  collateral_claimed: { icon: <AlertCircle size={14} />, bg: "bg-red-100 text-red-600" },
};

export default function Transactions() {
  const { transactions } = useApp();

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Transaction History</h1>
        <p className="text-sm text-muted-foreground mt-1">All on-chain activity recorded on BNB Chain</p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-blue-700">
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        <div className="text-xs">
          <strong>Demo Mode:</strong> Transaction hashes shown are simulated. In production, all transactions are verifiable on <strong>BscScan</strong>. The smart contract enforces all collateral and repayment logic automatically.
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
          <div className="text-4xl mb-3">📋</div>
          <div className="font-bold mb-1">No transactions yet</div>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border divide-y divide-border">
          {transactions.map((tx, i) => {
            const cfg = TX_ICON[tx.type] ?? TX_ICON.asset_registered;
            return (
              <div key={tx.id} className="p-4 flex items-start gap-4">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${cfg.bg}`}>
                  {cfg.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-foreground">{tx.description}</div>
                    {tx.amount && (
                      <div className="text-sm font-bold text-foreground shrink-0">${tx.amount.toLocaleString()}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      tx.status === "confirmed" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {tx.status === "confirmed" ? "✓ Confirmed" : "⏳ Pending"}
                    </span>
                    <span className="text-xs text-muted-foreground font-mono truncate max-w-[200px]">
                      {tx.txHash.slice(0, 20)}...
                    </span>
                    <button className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                      <ExternalLink size={10} />BscScan
                    </button>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(tx.timestamp).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
