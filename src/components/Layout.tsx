import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { useApp } from "@/store/AppContext";
import {
  LayoutDashboard, Wheat, CreditCard, TrendingUp, History,
  Menu, X, Sprout, ChevronDown
} from "lucide-react";

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles: Array<"farmer" | "investor">;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/", icon: <LayoutDashboard size={18} />, roles: ["farmer", "investor"] },
  { label: "My Assets", path: "/assets", icon: <Wheat size={18} />, roles: ["farmer"] },
  { label: "My Loans", path: "/loans", icon: <CreditCard size={18} />, roles: ["farmer"] },
  { label: "Invest", path: "/invest", icon: <TrendingUp size={18} />, roles: ["investor"] },
  { label: "Transactions", path: "/transactions", icon: <History size={18} />, roles: ["farmer", "investor"] },
];

export default function Layout({ children }: { children: ReactNode }) {
  const { currentRole, currentUser, setCurrentRole, walletBalance } = useApp();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = NAV_ITEMS.filter(n => n.roles.includes(currentRole));

  const NavLink = ({ item }: { item: NavItem }) => {
    const isActive = location === item.path || (item.path !== "/" && location.startsWith(item.path));
    return (
      <Link
        href={item.path}
        onClick={() => setSidebarOpen(false)}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
          isActive
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
        }`}
      >
        {item.icon}
        {item.label}
      </Link>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl gradient-green flex items-center justify-center shadow">
            <Sprout size={20} className="text-white" />
          </div>
          <div>
            <div className="font-bold text-foreground text-sm">AgriChain Vault</div>
            <div className="text-xs text-muted-foreground">BNB Chain · Testnet</div>
          </div>
        </div>
      </div>

      <div className="p-3 space-y-1 flex-1 overflow-y-auto">
        <div className="px-3 pt-2 pb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Navigation
        </div>
        {navItems.map(item => <NavLink key={item.path} item={item} />)}
      </div>

      <div className="p-4 border-t border-border space-y-3">
        <div className="bg-secondary rounded-xl p-3">
          <div className="text-xs text-muted-foreground mb-1">Wallet Balance</div>
          <div className="text-lg font-bold text-foreground">${walletBalance.toLocaleString()}</div>
          <div className="text-xs text-muted-foreground font-mono mt-1 truncate">0x742d...35Cc</div>
        </div>
        <div className="flex items-center gap-2 px-1">
          <div className="w-7 h-7 rounded-full gradient-green flex items-center justify-center text-white text-xs font-bold">
            {currentUser[0]}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-foreground truncate">{currentUser}</div>
            <div className="text-xs text-muted-foreground capitalize">{currentRole}</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-56 border-r border-border bg-card shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-card shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-14 border-b border-border bg-card/80 glass sticky top-0 z-30 flex items-center px-4 gap-3">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={18} />
          </button>

          <div className="flex-1" />

          {/* Role Switcher */}
          <div className="flex items-center bg-secondary rounded-xl p-1 gap-1">
            <button
              onClick={() => setCurrentRole("farmer")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentRole === "farmer"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Farmer
            </button>
            <button
              onClick={() => setCurrentRole("investor")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                currentRole === "investor"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Investor
            </button>
          </div>

          <div className="flex items-center gap-2 bg-secondary rounded-xl px-3 py-1.5">
            <div className="w-5 h-5 rounded-full gradient-green flex items-center justify-center text-white text-[10px] font-bold">
              {currentUser[0]}
            </div>
            <span className="text-xs font-medium hidden sm:block">{currentUser}</span>
            <ChevronDown size={12} className="text-muted-foreground" />
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
