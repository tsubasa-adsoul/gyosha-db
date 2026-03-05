import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Navbar from "./components/Navbar";
import ProvidersAdvanced from "./pages/ProvidersAdvanced";
import ProviderDetail from "./pages/ProviderDetail";
import Ranking from "./pages/Ranking";
import RankingSpecial from "./pages/RankingSpecial"; // ← 追加
import AdminProviders from "./pages/admin/AdminProviders";
import AdminRankingPages from "./pages/admin/AdminRankingPages"; // ← 追加
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import Report from "./pages/Report";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ProvidersAdvanced} />
      <Route path="/providers" component={ProvidersAdvanced} />
      <Route path="/providers/:slug" component={ProviderDetail} />
      <Route path="/ranking" component={Ranking} />
      <Route path="/ranking/:slug" component={RankingSpecial} /> {/* ← 追加 */}
      <Route path="/admin/providers" component={AdminProviders} />
      <Route path="/admin/ranking-pages" component={AdminRankingPages} /> {/* ← 追加 */}
      <Route path="/admin/analytics" component={AdminAnalytics} />
      <Route path="/report" component={Report} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              <Router />
            </main>
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;