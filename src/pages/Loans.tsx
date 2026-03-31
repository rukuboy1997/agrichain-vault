import { useState } from "react";
import { useApp } from "@/store/AppContext";
import { LoanStatusBadge } from "@/components/StatusBadge";
import { CheckCircle, Loader, Calendar, Percent, DollarSign } from "lucide-react";

export default function Loans() {
  const { loans, repayLoan, currentUser } = useApp();
  const [repaying, setRepaying] = useState<string | null>(null);
  const [success, setSuccess] = useState("");

  const myLoans = loans.filter(l => l.farmer === currentUser || loans.length > 0);

  const handleRepay = async (loanId: string) => {
    setRepaying(loanId);
    await new Promise(r => setTimeout(r, 2000));
    repayLoan(loanId);
    setRepaying(null);
    setSuccess(`Loan ${loanId} repaid successfully! Asset has been released.`);
    setTimeout(() => setSuccess(""), 3500);
  };

  const funded = myLoans.filter(l => l.status === "funded");
  const pending = myLoans.filter(l => l.status === "pending");
  const closed = myLoans.filter(l => l.status === "repaid" || l.status === "defaulted");

  const Section = ({ title, items }: { title: string; items: typeof myLoans }) => (
    items.length > 0 ? (
      <div>
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">{title}</h2>
        <div className="space-y-3">
          {items.map(loan => {
            const repayAmount = Math.round(loan.amountUSD * (1 + loan.interestRate / 100));
            return (
              <div key={loan.id} className="bg-card rounded-2xl border border-border p-5">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-foreground">{loan.assetName}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">Loan #{loan.id}</div>
                      </div>
                      <LoanStatusBadge status={loan.status} />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
                          <DollarSign size={13} className="text-blue-600" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Amount</div>
                          <div className="text-sm font-bold">${loan.amountUSD.toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
                          <Percent size={13} className="text-green-600" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Interest</div>
                          <div className="text-sm font-bold">{loan.interestRate}% APR</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center">
                          <Calendar size={13} className="text-purple-600" />
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Duration</div>
                          <div className="text-sm font-bold">{loan.durationDays}d</div>
                        </div>
                      </div>
                    </div>

                    {loan.investor && (
                      <div className="text-xs text-muted-foreground">
                        Funded by <span className="font-medium text-foreground">{loan.investor}</span>
                        {loan.fundedAt && ` · ${new Date(loan.fundedAt).toLocaleDateString()}`}
                      </div>
                    )}

                    {loan.txHash && (
                      <div className="text-xs font-mono text-muted-foreground truncate">
                        Tx: {loan.txHash.slice(0, 30)}...
                      </div>
                    )}

                    {loan.status === "funded" && (
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 flex justify-between items-center">
                        <div>
                          <div className="text-xs text-muted-foreground">Total Repayment</div>
                          <div className="font-bold text-primary">${repayAmount.toLocaleString()}</div>
                          <div className="text-xs text-muted-foreground">incl. ${loan.amountUSD * loan.interestRate / 100} interest</div>
                        </div>
                        <button
                          onClick={() => handleRepay(loan.id)}
                          disabled={repaying === loan.id}
                          className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity"
                        >
                          {repaying === loan.id ? (
                            <><Loader size={14} className="animate-spin" />Repaying...</>
                          ) : "Repay Loan"}
                        </button>
                      </div>
                    )}

                    {loan.status === "repaid" && (
                      <div className="flex items-center gap-2 text-green-600 text-sm font-medium">
                        <CheckCircle size={16} />
                        Loan fully repaid · Asset released
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ) : null
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">My Loans</h1>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700">
          <CheckCircle size={18} /><span className="text-sm font-medium">{success}</span>
        </div>
      )}

      {myLoans.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
          <div className="text-5xl mb-4">💳</div>
          <div className="font-bold text-lg mb-2">No loans yet</div>
          <div className="text-muted-foreground text-sm">Tokenize an asset first, then request a loan against it.</div>
        </div>
      ) : (
        <div className="space-y-6">
          <Section title="Active Loans" items={funded} />
          <Section title="Pending Funding" items={pending} />
          <Section title="Closed Loans" items={closed} />
        </div>
      )}
    </div>
  );
}
