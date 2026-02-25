import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { Layout } from "@/components/Layout";
import DailyEntry from "@/pages/DailyEntry";
import Analytics from "@/pages/Analytics";
import History from "@/pages/History";
import MyPlan from "@/pages/MyPlan";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={DailyEntry} />
        <Route path="/charts" component={Analytics} />
        <Route path="/history" component={History} />
        <Route path="/plan" component={MyPlan} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
