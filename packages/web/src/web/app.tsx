import { Route, Switch } from "wouter";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Providers } from "./components/provider";
import { ProtectedRoute } from "./components/protected-route";

// Pages
import IndexPage from "./pages/index";
import SignInPage from "./pages/sign-in";
import SignUpPage from "./pages/sign-up";
import DashboardPage from "./pages/dashboard";
import ChatPage from "./pages/chat";
import AgentsPage from "./pages/agents";
import WorkflowsPage from "./pages/workflows";
import IntegrationsPage from "./pages/integrations";
import KnowledgePage from "./pages/knowledge";
import ResearchPage from "./pages/research";
import SettingsPage from "./pages/settings";
import BillingPage from "./pages/billing";

function App() {
  return (
    <Providers>
      <Switch>
        {/* Public */}
        <Route path="/" component={IndexPage} />
        <Route path="/sign-in" component={SignInPage} />
        <Route path="/sign-up" component={SignUpPage} />

        {/* Protected */}
        <Route path="/dashboard">
          <ProtectedRoute><DashboardPage /></ProtectedRoute>
        </Route>
        <Route path="/chat">
          <ProtectedRoute><ChatPage /></ProtectedRoute>
        </Route>
        <Route path="/chat/:id">
          <ProtectedRoute><ChatPage /></ProtectedRoute>
        </Route>
        <Route path="/agents">
          <ProtectedRoute><AgentsPage /></ProtectedRoute>
        </Route>
        <Route path="/workflows">
          <ProtectedRoute><WorkflowsPage /></ProtectedRoute>
        </Route>
        <Route path="/integrations">
          <ProtectedRoute><IntegrationsPage /></ProtectedRoute>
        </Route>
        <Route path="/knowledge">
          <ProtectedRoute><KnowledgePage /></ProtectedRoute>
        </Route>
        <Route path="/research">
          <ProtectedRoute><ResearchPage /></ProtectedRoute>
        </Route>
        <Route path="/settings">
          <ProtectedRoute><SettingsPage /></ProtectedRoute>
        </Route>
        <Route path="/billing">
          <ProtectedRoute><BillingPage /></ProtectedRoute>
        </Route>

        {/* Fallback */}
        <Route>
          <div style={{ height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a", color: "#64748b", fontSize: 14 }}>
            404 — Page not found
          </div>
        </Route>
      </Switch>

      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Providers>
  );
}

export default App;
