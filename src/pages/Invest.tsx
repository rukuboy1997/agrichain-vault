import { useState } from "react";
import { useApp, Loan } from "@/store/AppContext";
import { LoanStatusBadge } from "@/components/StatusBadge";
import { TrendingUp, Shield, Zap, Loader, CheckCircle, DollarSign, Percent, Calendar, MapPin } from "lucide-react";

export default function Invest() {
  const { loans, assets, fundLoan, currentUser, walletBalance } = useApp();
  const [funding, setFunding] = useState<string | null>(null);
  const [success, setSuccess] = useState("");
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);

  const availableLoans = loans.filter(l => l.status === "pending");
  const myFunded = loans.filter(l => l.investor === currentUser);

  const getAsset = (assetId: string) => assets.find(a => a.id === assetId);

  const handleFund = async (loan: Loan) => {
    if (walletBalance < loan.amountUSD) return;
    setFunding(loan.id);
    await new Promise(r => setTimeout(r, 2200));
    fundLoan(loan.id);
    setFunding(null);
    setSuccess(`Successfully funded ${loan.assetName} loan! $${Math.round(loan.amountUSD * loan.interestRate / 100)} interest expected.`);
    setSelectedLoan(null);
    setTimeout(() => setSuccess(""), 4000);
  };

  const LoanCard = ({ loan, canFund }: { loan: Loan; canFund: boolean }) => {
    const asset = getAsset(loan.assetId);
    const interest = Math.round(loan.amountUSD * loan.interestRate / 100);
    const returnAmount = loan.amountUSD + interest;

    return (
      <div className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-md transition-shadow">
        <div className="gradient-green h-14 flex items-center px-5 gap-3">
          <span className="text-3xl">{asset?.imageEmoji ?? "🌾"}</span>
          <div className="text-white">
            <div className="font-bold text-sm">{loan.assetName}</div>
            <div className="text-xs opacity-80">{asset?.location ?? "—"}</div>
          </div>
          <div className="ml-auto">
            <LoanStatusBadge status={loan.status} />
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-2 bg-secondary rounded-xl">
              <div className="text-lg font-bold text-foreground">${loan.amountUSD.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Loan Size</div>
            </div>
            <div className="text-center p-2 bg-secondary rounded-xl">
              <div className="text-lg font-bold text-green-600">{loan.interestRate}%</div>
              <div className="text-xs text-muted-foreground">APR</div>
            </div>
            <div className="text-center p-2 bg-secondary rounded-xl">
              <div className="text-lg font-bold text-foreground">{loan.durationDays}d</div>
              <div className="text-xs text-muted-foreground">Duration</div>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Farmer</span>
              <span className="font-medium">{loan.farmer}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Collateral Value</span>
              <span className="font-medium">${asset?.valueUSD.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">LTV Ratio</span>
              <span className="font-medium text-green-600">
                {asset ? Math.round((loan.amountUSD / asset.valueUSD) * 100) : "—"}% (safe)
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="text-muted-foreground">Expected Return</span>
              <span className="font-bold text-primary">+${interest.toLocaleString()}</span>
            </div>
          </div>

          {canFund && (
            <button
              onClick={() => handleFund(loan)}
              disabled={funding === loan.id || walletBalance < loan.amountUSD}
              className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-opacity"
            >
              {funding === loan.id
                ? <><Loader size={16} className="animate-spin" />Processing on BNB Chain...</>
                : walletBalance < loan.amountUSD
                ? "Insufficient Balance"
                : `Fund $${loan.amountUSD.toLocaleString()} → Earn $${interest.toLocaleString()}`}
            </button>
          )}

          {!canFund && loan.investor && (
            <div className="text-xs text-center text-muted-foreground pt-1">
              Funded by {loan.investor}{loan.fundedAt ? ` · ${new Date(loan.fundedAt).toLocaleDateString()}` : ""}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Investment Opportunities</h1>
          <p className="text-muted-foreground text-sm mt-1">Fund real agricultural assets and earn transparent returns on BNB Chain</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">Available Balance</div>
          <div className="text-xl font-bold text-primary">${walletBalance.toLocaleString()}</div>
        </div>
      </div>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700">
          <CheckCircle size={18} /><span className="text-sm font-medium">{success}</span>
        </div>
      )}

      {/* Why Invest Banner */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { icon: <Shield size={18} className="text-green-600" />, title: "Asset-Backed", desc: "Real crop collateral secures every loan", bg: "bg-green-50 border-green-200" },
          { icon: <TrendingUp size={18} className="text-blue-600" />, title: "Transparent Returns", desc: "Smart contract enforces all terms on-chain", bg: "bg-blue-50 border-blue-200" },
          { icon: <Zap size={18} className="text-yellow-600" />, title: "Instant Settlement", desc: "BNB Chain enables fast, low-fee transactions", bg: "bg-yellow-50 border-yellow-200" },
        ].map(f => (
          <div key={f.title} className={`rounded-xl border p-3 ${f.bg}`}>
            <div className="mb-1">{f.icon}</div>
            <div className="text-sm font-bold">{f.title}</div>
            <div className="text-xs text-muted-foreground">{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Available Loans */}
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Open Loan Requests ({availableLoans.length})
        </h2>
        {availableLoans.length === 0 ? (
          <div className="bg-card rounded-2xl border border-border p-10 text-center">
            <div className="text-4xl mb-3">🌱</div>
            <div className="font-bold mb-1">No open loans right now</div>
            <div className="text-sm text-muted-foreground">Switch to Farmer mode to create a loan request.</div>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableLoans.map(l => <LoanCard key={l.id} loan={l} canFund={true} />)}
          </div>
        )}
      </div>

      {/* My Funded Loans */}
      {myFunded.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            My Funded Loans ({myFunded.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myFunded.map(l => <LoanCard key={l.id} loan={l} canFund={false} />)}
          </div>
        </div>
      )}
    </div>
  );
}
