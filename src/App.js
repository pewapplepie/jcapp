import React, { lazy, Suspense, useEffect } from "react";
import {
  BrowserRouter,
  HashRouter,
  useLocation,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { AdminProvider } from "./context/AdminContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import GridBackground from "./components/GridBackground";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import NewProjectPage from "./pages/NewProjectPage";

const GamePage = lazy(() => import("./pages/GamePage"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));

function AppContent() {
  const { isDarkMode } = useTheme();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div
      className={`App portfolio-shell flex flex-col min-h-screen ${
        isDarkMode ? "bg-black text-white" : "bg-white text-black"
      }`}
    >
      <GridBackground />
      <Header />
      <div className="flex-1 min-w-0">
      <Suspense fallback={<p role="status" className="text-center py-8">Loading…</p>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/blogs" element={<Navigate to="/projects" replace />} />
        <Route path="/cv" element={<Navigate to="/about" replace />} />
        <Route path="/rust_gameoflife" element={<GamePage />} />
        <Route path="/new_project" element={<NewProjectPage />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      </div>
      <Footer />
    </div>
  );
}

function App() {
  // GitHub Pages cannot serve nested SPA URLs on a direct visit.
  const Router = process.env.NODE_ENV === "production" ? HashRouter : BrowserRouter;

  return (
    <ThemeProvider>
      <AdminProvider>
        <Router>
          <AppContent />
        </Router>
      </AdminProvider>
    </ThemeProvider>
  );
}

export default App;
