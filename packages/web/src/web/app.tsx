import { Route, Switch } from "wouter";
import Index from "./pages/index";
import Contests from "./pages/contests";
import Leaderboard from "./pages/leaderboard";
import Members from "./pages/members";
import SignIn from "./pages/signin";
import SignUp from "./pages/signup";
import Profile from "./pages/profile";
import Upload from "./pages/upload";
import Projects from "./pages/projects";
import AdminAddContest from "./pages/admin-add-contest";
import AdminIndex from "./pages/admin-index";
import AdminRoute from "./components/AdminRoute";
import { Provider } from "./components/provider";
import { AuthProvider } from "./context/AuthContext";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  return (
    <AuthProvider>
      <Provider>
        <Switch>
          <Route path="/" component={Index} />
          <Route path="/contests" component={Contests} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/members" component={Members} />
          <Route path="/signin" component={SignIn} />
          <Route path="/signup" component={SignUp} />
          <Route path="/profile" component={Profile} />
          <Route path="/upload" component={Upload} />
          <Route path="/projects/:contestId" component={Projects} />
          <Route path="/projects" component={Projects} />
          <Route path="/admin">
            <AdminIndex />
          </Route>
          <Route path="/admin/addContest">
            <AdminRoute><AdminAddContest /></AdminRoute>
          </Route>
          <Route path="/admin/editContest/:id">
            <AdminRoute><AdminAddContest /></AdminRoute>
          </Route>
        </Switch>
        {import.meta.env.DEV && <AgentFeedback />}
        {<RunableBadge />}
      </Provider>
    </AuthProvider>
  );
}

export default App;
