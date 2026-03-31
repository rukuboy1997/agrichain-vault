import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider } from "@/store/AppContext";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Assets from "@/pages/Assets";
import Loans from "@/pages/Loans";
import Invest from "@/pages/Invest";
import Transactions from "@/pages/Transactions";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/assets" component={Assets} />
        <Route path="/loans" component={Loans} />
        <Route path="/invest" component={Invest} />
        <Route path="/transactions" component={Transactions} />
        <Route>
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="text-5xl mb-4">🌾</div>
              <h2 className="text-xl font-bold mb-2">Page not found</h2>
              <a href="/" className="text-primary hover:underline text-sm">Back to Dashboard</a>
            </div>
          </div>
        </Route>
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
