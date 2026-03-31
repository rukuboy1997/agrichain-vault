import { createContext, useContext, useState, ReactNode } from "react";

export type AssetStatus = "registered" | "tokenized" | "collateral" | "released";
export type LoanStatus = "pending" | "funded" | "repaid" | "defaulted";

export interface Asset {
  id: string;
  name: string;
  type: string;
  quantity: number;
  unit: string;
  valueUSD: number;
  farmer: string;
  location: string;
  status: AssetStatus;
  tokenId: string;
  createdAt: string;
  imageEmoji: string;
}

export interface Loan {
  id: string;
  assetId: string;
  assetName: string;
  farmer: string;
  amountUSD: number;
  interestRate: number;
  durationDays: number;
  status: LoanStatus;
  investor?: string;
  requestedAt: string;
  fundedAt?: string;
  repaidAt?: string;
  txHash?: string;
}

export interface Transaction {
  id: string;
  type: "asset_registered" | "asset_tokenized" | "loan_requested" | "loan_funded" | "loan_repaid" | "collateral_claimed";
  description: string;
  amount?: number;
  txHash: string;
  timestamp: string;
  status: "confirmed" | "pending";
}

interface AppState {
  currentRole: "farmer" | "investor";
  currentUser: string;
  assets: Asset[];
  loans: Loan[];
  transactions: Transaction[];
  walletBalance: number;
}

interface AppContextType extends AppState {
  setCurrentRole: (role: "farmer" | "investor") => void;
  addAsset: (asset: Omit<Asset, "id" | "status" | "tokenId" | "createdAt">) => Asset;
  tokenizeAsset: (assetId: string) => void;
  requestLoan: (loan: Omit<Loan, "id" | "status" | "requestedAt">) => Loan;
  fundLoan: (loanId: string) => void;
  repayLoan: (loanId: string) => void;
}

const generateId = () => Math.random().toString(36).slice(2, 10).toUpperCase();
const generateTxHash = () => "0x" + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join("");
const now = () => new Date().toISOString();

const INITIAL_ASSETS: Asset[] = [
  {
    id: "A001",
    name: "White Maize Harvest",
    type: "Grain",
    quantity: 5000,
    unit: "kg",
    valueUSD: 2500,
    farmer: "Farmer Kwame",
    location: "Kumasi, Ghana",
    status: "tokenized",
    tokenId: "AGR-001",
    createdAt: "2026-03-01T08:00:00Z",
    imageEmoji: "🌽",
  },
  {
    id: "A002",
    name: "Cassava Stock",
    type: "Root Crop",
    quantity: 3000,
    unit: "kg",
    valueUSD: 1800,
    farmer: "Farmer Amara",
    location: "Lagos, Nigeria",
    status: "collateral",
    tokenId: "AGR-002",
    createdAt: "2026-03-05T09:00:00Z",
    imageEmoji: "🥔",
  },
  {
    id: "A003",
    name: "Soybean Crop",
    type: "Legume",
    quantity: 2000,
    unit: "kg",
    valueUSD: 3200,
    farmer: "Farmer Chidi",
    location: "Nairobi, Kenya",
    status: "tokenized",
    tokenId: "AGR-003",
    createdAt: "2026-03-10T10:00:00Z",
    imageEmoji: "🫘",
  },
];

const INITIAL_LOANS: Loan[] = [
  {
    id: "L001",
    assetId: "A001",
    assetName: "White Maize Harvest",
    farmer: "Farmer Kwame",
    amountUSD: 2000,
    interestRate: 5,
    durationDays: 90,
    status: "funded",
    investor: "Investor Diana",
    requestedAt: "2026-03-02T10:00:00Z",
    fundedAt: "2026-03-03T11:00:00Z",
    txHash: generateTxHash(),
  },
  {
    id: "L002",
    assetId: "A002",
    assetName: "Cassava Stock",
    farmer: "Farmer Amara",
    amountUSD: 1500,
    interestRate: 4,
    durationDays: 60,
    status: "funded",
    investor: "Investor Yaw",
    requestedAt: "2026-03-06T09:00:00Z",
    fundedAt: "2026-03-07T12:00:00Z",
    txHash: generateTxHash(),
  },
  {
    id: "L003",
    assetId: "A003",
    assetName: "Soybean Crop",
    farmer: "Farmer Chidi",
    amountUSD: 2800,
    interestRate: 6,
    durationDays: 120,
    status: "pending",
    requestedAt: "2026-03-12T08:00:00Z",
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: "T001",
    type: "asset_tokenized",
    description: "White Maize Harvest tokenized as AGR-001",
    txHash: generateTxHash(),
    timestamp: "2026-03-01T08:30:00Z",
    status: "confirmed",
  },
  {
    id: "T002",
    type: "loan_requested",
    description: "Loan of $2,000 requested against AGR-001",
    amount: 2000,
    txHash: generateTxHash(),
    timestamp: "2026-03-02T10:05:00Z",
    status: "confirmed",
  },
  {
    id: "T003",
    type: "loan_funded",
    description: "Loan L001 funded by Investor Diana",
    amount: 2000,
    txHash: generateTxHash(),
    timestamp: "2026-03-03T11:10:00Z",
    status: "confirmed",
  },
  {
    id: "T004",
    type: "asset_tokenized",
    description: "Cassava Stock tokenized as AGR-002",
    txHash: generateTxHash(),
    timestamp: "2026-03-05T09:20:00Z",
    status: "confirmed",
  },
  {
    id: "T005",
    type: "loan_funded",
    description: "Loan L002 funded by Investor Yaw",
    amount: 1500,
    txHash: generateTxHash(),
    timestamp: "2026-03-07T12:15:00Z",
    status: "confirmed",
  },
  {
    id: "T006",
    type: "asset_tokenized",
    description: "Soybean Crop tokenized as AGR-003",
    txHash: generateTxHash(),
    timestamp: "2026-03-10T10:05:00Z",
    status: "confirmed",
  },
  {
    id: "T007",
    type: "loan_requested",
    description: "Loan of $2,800 requested against AGR-003",
    amount: 2800,
    txHash: generateTxHash(),
    timestamp: "2026-03-12T08:10:00Z",
    status: "confirmed",
  },
];

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>({
    currentRole: "farmer",
    currentUser: "Farmer Kwame",
    assets: INITIAL_ASSETS,
    loans: INITIAL_LOANS,
    transactions: INITIAL_TRANSACTIONS,
    walletBalance: 4800,
  });

  const setCurrentRole = (role: "farmer" | "investor") => {
    setState(s => ({
      ...s,
      currentRole: role,
      currentUser: role === "farmer" ? "Farmer Kwame" : "Investor Diana",
    }));
  };

  const addAsset = (asset: Omit<Asset, "id" | "status" | "tokenId" | "createdAt">) => {
    const newAsset: Asset = {
      ...asset,
      id: "A" + generateId(),
      status: "registered",
      tokenId: "",
      createdAt: now(),
    };
    const tx: Transaction = {
      id: "T" + generateId(),
      type: "asset_registered",
      description: `${asset.name} registered on-chain`,
      txHash: generateTxHash(),
      timestamp: now(),
      status: "confirmed",
    };
    setState(s => ({ ...s, assets: [...s.assets, newAsset], transactions: [tx, ...s.transactions] }));
    return newAsset;
  };

  const tokenizeAsset = (assetId: string) => {
    const tokenId = "AGR-" + generateId();
    const tx: Transaction = {
      id: "T" + generateId(),
      type: "asset_tokenized",
      description: `Asset tokenized as ${tokenId} on BNB Chain`,
      txHash: generateTxHash(),
      timestamp: now(),
      status: "confirmed",
    };
    setState(s => ({
      ...s,
      assets: s.assets.map(a => a.id === assetId ? { ...a, status: "tokenized" as AssetStatus, tokenId } : a),
      transactions: [tx, ...s.transactions],
    }));
  };

  const requestLoan = (loan: Omit<Loan, "id" | "status" | "requestedAt">) => {
    const newLoan: Loan = {
      ...loan,
      id: "L" + generateId(),
      status: "pending",
      requestedAt: now(),
    };
    const tx: Transaction = {
      id: "T" + generateId(),
      type: "loan_requested",
      description: `Loan of $${loan.amountUSD.toLocaleString()} requested against ${loan.assetName}`,
      amount: loan.amountUSD,
      txHash: generateTxHash(),
      timestamp: now(),
      status: "confirmed",
    };
    setState(s => ({
      ...s,
      loans: [...s.loans, newLoan],
      assets: s.assets.map(a => a.id === loan.assetId ? { ...a, status: "collateral" as AssetStatus } : a),
      transactions: [tx, ...s.transactions],
    }));
    return newLoan;
  };

  const fundLoan = (loanId: string) => {
    const loan = state.loans.find(l => l.id === loanId);
    if (!loan) return;
    const txHash = generateTxHash();
    const tx: Transaction = {
      id: "T" + generateId(),
      type: "loan_funded",
      description: `Loan ${loanId} funded by ${state.currentUser}`,
      amount: loan.amountUSD,
      txHash,
      timestamp: now(),
      status: "confirmed",
    };
    setState(s => ({
      ...s,
      loans: s.loans.map(l => l.id === loanId ? {
        ...l, status: "funded" as LoanStatus, investor: s.currentUser, fundedAt: now(), txHash
      } : l),
      walletBalance: s.walletBalance - loan.amountUSD,
      transactions: [tx, ...s.transactions],
    }));
  };

  const repayLoan = (loanId: string) => {
    const loan = state.loans.find(l => l.id === loanId);
    if (!loan) return;
    const txHash = generateTxHash();
    const repayAmount = Math.round(loan.amountUSD * (1 + loan.interestRate / 100));
    const tx: Transaction = {
      id: "T" + generateId(),
      type: "loan_repaid",
      description: `Loan ${loanId} repaid — asset released to farmer`,
      amount: repayAmount,
      txHash,
      timestamp: now(),
      status: "confirmed",
    };
    setState(s => ({
      ...s,
      loans: s.loans.map(l => l.id === loanId ? { ...l, status: "repaid" as LoanStatus, repaidAt: now(), txHash } : l),
      assets: s.assets.map(a => a.id === loan.assetId ? { ...a, status: "released" as AssetStatus } : a),
      walletBalance: s.walletBalance + repayAmount,
      transactions: [tx, ...s.transactions],
    }));
  };

  return (
    <AppContext.Provider value={{ ...state, setCurrentRole, addAsset, tokenizeAsset, requestLoan, fundLoan, repayLoan }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
