import { useState } from "react";
import { useApp, Asset } from "@/store/AppContext";
import { AssetStatusBadge } from "@/components/StatusBadge";
import { Plus, Coins, X, CheckCircle, AlertCircle, Loader } from "lucide-react";

type Step = "list" | "add" | "tokenize" | "confirm";

const CROP_OPTIONS = [
  { name: "Maize", type: "Grain", emoji: "🌽" },
  { name: "Cassava", type: "Root Crop", emoji: "🥔" },
  { name: "Soybean", type: "Legume", emoji: "🫘" },
  { name: "Yam", type: "Root Crop", emoji: "🍠" },
  { name: "Rice", type: "Grain", emoji: "🌾" },
  { name: "Cocoa", type: "Cash Crop", emoji: "🍫" },
  { name: "Groundnut", type: "Legume", emoji: "🥜" },
  { name: "Coffee", type: "Cash Crop", emoji: "☕" },
];

const LOCATIONS = ["Kumasi, Ghana", "Lagos, Nigeria", "Nairobi, Kenya", "Accra, Ghana", "Kampala, Uganda", "Abidjan, Côte d'Ivoire"];

export default function Assets() {
  const { assets, addAsset, tokenizeAsset, requestLoan, currentUser } = useApp();
  const [step, setStep] = useState<Step>("list");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    cropIndex: 0,
    quantity: "",
    location: LOCATIONS[0],
    pricePerUnit: "",
  });

  const myAssets = assets;

  const estimatedValue = Number(form.quantity) * Number(form.pricePerUnit);

  const handleAddAsset = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1800));
    const crop = CROP_OPTIONS[form.cropIndex];
    const asset = addAsset({
      name: `${form.location.split(",")[0]} ${crop.name}`,
      type: crop.type,
      quantity: Number(form.quantity),
      unit: "kg",
      valueUSD: estimatedValue,
      farmer: currentUser,
      location: form.location,
      imageEmoji: crop.emoji,
    });
    setLoading(false);
    setSuccess(`Asset "${asset.name}" registered on-chain!`);
    setSelectedAsset(asset);
    setTimeout(() => { setSuccess(""); setStep("list"); }, 2500);
  };

  const handleTokenize = async (asset: Asset) => {
    setSelectedAsset(asset);
    setStep("tokenize");
    setLoading(true);
    await new Promise(r => setTimeout(r, 2200));
    tokenizeAsset(asset.id);
    setLoading(false);
    setSuccess(`Asset tokenized successfully on BNB Chain!`);
    setTimeout(() => { setSuccess(""); setStep("list"); setSelectedAsset(null); }, 2500);
  };

  const handleRequestLoan = (asset: Asset) => {
    setSelectedAsset(asset);
    setStep("confirm");
  };

  const doRequestLoan = async () => {
    if (!selectedAsset) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1600));
    const loanAmount = Math.round(selectedAsset.valueUSD * 0.8);
    requestLoan({
      assetId: selectedAsset.id,
      assetName: selectedAsset.name,
      farmer: currentUser,
      amountUSD: loanAmount,
      interestRate: 5,
      durationDays: 90,
    });
    setLoading(false);
    setSuccess(`Loan request of $${loanAmount.toLocaleString()} submitted!`);
    setTimeout(() => { setSuccess(""); setStep("list"); setSelectedAsset(null); }, 2500);
  };

  if (step === "add") {
    return (
      <div className="max-w-lg space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setStep("list")} className="p-2 rounded-xl hover:bg-secondary"><X size={18} /></button>
          <h1 className="text-xl font-bold">Register New Asset</h1>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700">
            <CheckCircle size={18} /><span className="text-sm font-medium">{success}</span>
          </div>
        )}

        <div className="bg-card rounded-2xl border border-border p-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Select Crop Type</label>
            <div className="grid grid-cols-4 gap-2">
              {CROP_OPTIONS.map((c, i) => (
                <button
                  key={c.name}
                  onClick={() => setForm(f => ({ ...f, cropIndex: i }))}
                  className={`flex flex-col items-center gap-1 p-2.5 rounded-xl border-2 transition-all ${
                    form.cropIndex === i ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                  }`}
                >
                  <span className="text-2xl">{c.emoji}</span>
                  <span className="text-xs font-medium">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Quantity (kg)</label>
            <input
              type="number"
              value={form.quantity}
              onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
              placeholder="e.g. 5000"
              className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Price per kg (USD)</label>
            <input
              type="number"
              value={form.pricePerUnit}
              onChange={e => setForm(f => ({ ...f, pricePerUnit: e.target.value }))}
              placeholder="e.g. 0.50"
              step="0.01"
              className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 text-foreground">Location</label>
            <select
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              className="w-full bg-background border border-border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          {estimatedValue > 0 && (
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
              <div className="text-xs text-muted-foreground mb-1">Estimated Asset Value</div>
              <div className="text-2xl font-bold text-primary">${estimatedValue.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground mt-1">Max loan eligibility: ${Math.round(estimatedValue * 0.8).toLocaleString()} (80% LTV)</div>
            </div>
          )}

          <button
            onClick={handleAddAsset}
            disabled={loading || !form.quantity || !form.pricePerUnit}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {loading ? <><Loader size={16} className="animate-spin" />Submitting to BNB Chain...</> : "Register Asset On-Chain"}
          </button>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-2 text-blue-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <div className="text-xs">
              <strong>Demo Mode:</strong> In production, asset data is verified by oracle nodes before being minted as an RWA token on BNB Chain. The smart contract enforces all collateral rules automatically.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === "tokenize" || (loading && selectedAsset)) {
    return (
      <div className="max-w-lg space-y-6">
        <h1 className="text-xl font-bold">Tokenizing Asset</h1>
        <div className="bg-card rounded-2xl border border-border p-8 text-center space-y-4">
          {loading ? (
            <>
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Loader size={32} className="text-primary animate-spin" />
              </div>
              <div className="font-bold text-lg">Minting on BNB Chain...</div>
              <div className="text-sm text-muted-foreground">Smart contract is processing your asset tokenization. This may take a few seconds.</div>
              <div className="space-y-2 text-left mt-4">
                {["Validating asset data", "Creating RWA token", "Recording on BNB Chain"].map((s, i) => (
                  <div key={s} className="flex items-center gap-3 p-2 rounded-lg bg-secondary">
                    <Loader size={14} className="animate-spin text-primary" />
                    <span className="text-sm">{s}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              <div className="font-bold text-lg text-green-700">{success}</div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (step === "confirm" && selectedAsset) {
    const loanAmount = Math.round(selectedAsset.valueUSD * 0.8);
    return (
      <div className="max-w-lg space-y-6">
        <div className="flex items-center gap-3">
          <button onClick={() => { setStep("list"); setSelectedAsset(null); }} className="p-2 rounded-xl hover:bg-secondary"><X size={18} /></button>
          <h1 className="text-xl font-bold">Request Loan</h1>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 text-green-700">
            <CheckCircle size={18} /><span className="text-sm font-medium">{success}</span>
          </div>
        )}

        <div className="bg-card rounded-2xl border border-border p-5 space-y-4">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <span className="text-4xl">{selectedAsset.imageEmoji}</span>
            <div>
              <div className="font-bold">{selectedAsset.name}</div>
              <div className="text-sm text-muted-foreground">{selectedAsset.quantity} {selectedAsset.unit} · Token: {selectedAsset.tokenId}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Asset Value</span>
              <span className="font-semibold">${selectedAsset.valueUSD.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Loan-to-Value (LTV)</span>
              <span className="font-semibold">80%</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Interest Rate</span>
              <span className="font-semibold">5% APR</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Duration</span>
              <span className="font-semibold">90 days</span>
            </div>
            <div className="border-t border-border pt-3 flex justify-between">
              <span className="font-bold">Loan Amount</span>
              <span className="font-bold text-primary text-lg">${loanAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-xs text-orange-700">
            <strong>Note:</strong> Your asset token will be locked as collateral in the smart contract. On repayment + interest, your asset is released. On default, the investor may claim the collateral.
          </div>

          <button
            onClick={doRequestLoan}
            disabled={loading}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 hover:opacity-90 transition-opacity"
          >
            {loading ? <><Loader size={16} className="animate-spin" />Submitting...</> : `Submit Loan Request — $${loanAmount.toLocaleString()}`}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Assets</h1>
        <button
          onClick={() => setStep("add")}
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-sm"
        >
          <Plus size={16} />Add Asset
        </button>
      </div>

      {myAssets.length === 0 ? (
        <div className="bg-card rounded-2xl border border-border p-12 text-center">
          <div className="text-5xl mb-4">🌾</div>
          <div className="font-bold text-lg mb-2">No assets yet</div>
          <div className="text-muted-foreground text-sm mb-4">Register your first agricultural asset to get started.</div>
          <button onClick={() => setStep("add")} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90">
            Register First Asset
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {myAssets.map(a => (
            <div key={a.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-md transition-shadow">
              <div className="gradient-green h-28 flex items-center justify-center text-6xl">
                {a.imageEmoji}
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <div className="font-bold text-foreground">{a.name}</div>
                  <div className="text-xs text-muted-foreground">{a.type} · {a.location}</div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Quantity</span>
                  <span className="font-medium">{a.quantity.toLocaleString()} {a.unit}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Value</span>
                  <span className="font-bold text-foreground">${a.valueUSD.toLocaleString()}</span>
                </div>
                {a.tokenId && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Token ID</span>
                    <span className="font-mono text-xs text-primary">{a.tokenId}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-2 border-t border-border">
                  <AssetStatusBadge status={a.status} />
                  <div className="flex gap-2">
                    {a.status === "registered" && (
                      <button
                        onClick={() => handleTokenize(a)}
                        className="flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
                      >
                        <Coins size={12} />Tokenize
                      </button>
                    )}
                    {a.status === "tokenized" && (
                      <button
                        onClick={() => handleRequestLoan(a)}
                        className="flex items-center gap-1.5 bg-accent text-accent-foreground px-3 py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity"
                      >
                        Request Loan
                      </button>
                    )}
                    {a.status === "collateral" && (
                      <span className="text-xs text-orange-600 font-medium">Locked as Collateral</span>
                    )}
                    {a.status === "released" && (
                      <span className="text-xs text-green-600 font-medium">Asset Released</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
