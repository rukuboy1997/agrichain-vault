import { useApp } from "@/store/AppContext";
import { Wheat, CreditCard, TrendingUp, CheckCircle, ArrowUpRight, Zap } from "lucide-react";
import { Link } from "wouter";
import { AssetStatusBadge, LoanStatusBadge } from "@/components/StatusBadge";

export default function Dashboard() {
  const { assets, loans, transactions, currentRole, currentUser } = useApp();

  const totalAssets = assets.length;
  const totalAssetValue = assets.reduce((s, a) => s + a.valueUSD, 0);
  const activeLoans = loans.filter(l => l.status === "funded").length;
  const totalLoanValue = loans.filter(l => l.status === "funded").reduce((s, l) => s + l.amountUSD, 0);
  const pendingLoans = loans.filter(l => l.status === "pending").length;
  const repaidLoans = loans.filter(l => l.status === "repaid").length;

  const recentTx = transactions.slice(0, 4);
  const recentAssets = assets.slice(-3).reverse();
  const recentLoans = loans.slice(-3).reverse();

  const stats = currentRole === "farmer"
    ? [
        { label: "Total Assets", value: totalAssets.toString(), sub: `$${totalAssetValue.toLocaleString()} value`, icon: <Wheat size={20} />, color: "bg-green-100 text-green-600" },
        { label: "Active Loans", value: activeLoans.toString(), sub: `$${totalLoanValue.toLocaleString()} funded`, icon: <CreditCard size={20} />, color: "bg-blue-100 text-blue-600" },
        { label: "Pending Requests", value: pendingLoans.toString(), sub: "awaiting investors", icon: <TrendingUp size={20} />, color: "bg-yellow-100 text-yellow-600" },
        { label: "Loans Repaid", value: repaidLoans.toString(), sub: "successful repayments", icon: <CheckCircle size={20} />, color: "bg-purple-100 text-purple-600" },
      ]
    : [
        { label: "Available Loans", value: pendingLoans.toString(), sub: "open for funding", icon: <Zap size={20} />, color: "bg-yellow-100 text-yellow-600" },
        { label: "Funded Loans", value: loans.filter(l => l.investor === currentUser || currentRole === "investor").filter(l => l.status === "funded").length.toString(), sub: `$${totalLoanValue.toLocaleString()} deployed`, icon: <TrendingUp size={20} />, color: "bg-blue-100 text-blue-600" },
        { label: "Total Assets", value: totalAssets.toString(), sub: "on-chain collateral", icon: <Wheat size={20} />, color: "bg-green-100 text-green-600" },
        { label: "Loans Repaid", value: repaidLoans.toString(), sub: "completed", icon: <CheckCircle size={20} />, color: "bg-purple-100 text-purple-600" },
      ];

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Welcome back, {currentUser} 👋</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {currentRole === "farmer"
              ? "Manage your tokenized agricultural assets and loans"
              : "Discover and fund real-world agricultural assets"}
          </p>
        </div>
        {currentRole === "farmer" ? (
          <Link href="/assets" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm">
            + Add Asset
          </Link>
        ) : (
          <Link href="/invest" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm">
            View Opportunities <ArrowUpRight size={16} />
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="bg-card rounded-2xl p-4 border border-border">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                {s.icon}
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground">{s.value}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            <div className="text-xs text-primary font-medium mt-1">{s.sub}</div>
          </div>
        ))}
      </div>

      {/* How It Works Banner */}
      <div className="gradient-green rounded-2xl p-5 text-white">
        <div className="text-sm font-semibold mb-3 opacity-80 uppercase tracking-wider">How AgriChain Vault Works</div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { step: "01", title: "Register Asset", desc: "Farmer submits crop info on-chain" },
            { step: "02", title: "Tokenize", desc: "Asset minted as RWA token on BNB Chain" },
            { step: "03", title: "Request Loan", desc: "Token used as collateral for loan" },
            { step: "04", title: "Get Funded", desc: "Investor funds → smart contract executes" },
          ].map(w => (
            <div key={w.step} className="flex flex-col gap-1">
              <div className="text-2xl font-black opacity-30">{w.step}</div>
              <div className="text-sm font-bold">{w.title}</div>
              <div className="text-xs opacity-75">{w.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity + Assets */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-card rounded-2xl border border-border">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-bold text-foreground">Recent Activity</h2>
            <Link href="/transactions" className="text-xs text-primary font-medium hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {recentTx.map(tx => (
              <div key={tx.id} className="p-4 flex items-start gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  tx.type === "loan_funded" ? "bg-blue-100 text-blue-600" :
                  tx.type === "asset_tokenized" ? "bg-green-100 text-green-600" :
                  tx.type === "loan_repaid" ? "bg-purple-100 text-purple-600" :
                  "bg-yellow-100 text-yellow-600"
                }`}>
                  {tx.type === "loan_funded" ? <TrendingUp size={14} /> :
                   tx.type === "asset_tokenized" ? <Wheat size={14} /> :
                   tx.type === "loan_repaid" ? <CheckCircle size={14} /> :
                   <CreditCard size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">{tx.description}</div>
                  <div className="text-xs text-muted-foreground font-mono mt-0.5">{tx.txHash.slice(0, 18)}...</div>
                </div>
                {tx.amount && (
                  <div className="text-sm font-bold text-foreground shrink-0">${tx.amount.toLocaleString()}</div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Recent Assets or Loans */}
        <div className="bg-card rounded-2xl border border-border">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-bold text-foreground">{currentRole === "farmer" ? "My Assets" : "Loan Requests"}</h2>
            <Link href={currentRole === "farmer" ? "/assets" : "/invest"} className="text-xs text-primary font-medium hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-border">
            {currentRole === "farmer"
              ? recentAssets.map(a => (
                  <div key={a.id} className="p-4 flex items-center gap-3">
                    <div className="text-3xl">{a.imageEmoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-foreground truncate">{a.name}</div>
                      <div className="text-xs text-muted-foreground">{a.quantity} {a.unit} · {a.location}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold">${a.valueUSD.toLocaleString()}</div>
                      <AssetStatusBadge status={a.status} />
                    </div>
                  </div>
                ))
              : recentLoans.map(l => (
                  <div key={l.id} className="p-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-lg">🌾</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold truncate">{l.assetName}</div>
                      <div className="text-xs text-muted-foreground">{l.farmer} · {l.interestRate}% APR</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-bold">${l.amountUSD.toLocaleString()}</div>
                      <LoanStatusBadge status={l.status} />
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}
