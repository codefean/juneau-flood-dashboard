import React from "react";
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import "./styles/App2.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToHashElement from "./components/ScrollToHashElement";
import Home from "./pages/Home";
import FloodLevels from "./pages/FloodLevels";
import FloodForecast from "./pages/FloodForecast";
import FloodEvents from "./pages/FloodEvents";
import SuicideBasin from "./pages/SuicideBasin";
import Feedback from "./pages/feedback";
import SBmodel from "./pages/SBmodel2";

// Each route sets the browser tab title
const Page = ({ title, children }) => {
  React.useEffect(() => {
    document.title = title ? `${title} · Juneau Glacial Flood Dashboard` : "Juneau Glacial Flood Dashboard";
  }, [title]);
  return children;
};

const Layout = () => {
  const { pathname, hash } = useLocation();
  const isMinimal = pathname === "/sb-model"; // stand-alone 3D model, no header/footer
  const isFull = pathname === "/flood-map"; // map fills the screen under the header

  // Start each page at the top (unless linking to a section)
  React.useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className={`app-container ${isFull ? "is-full-route" : ""} ${isMinimal ? "full-screen-page" : ""}`}>
      {!isMinimal && <Header />}

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/home" />} />
          <Route path="/home" element={<Page><Home /></Page>} />
          <Route path="/flood-map" element={<Page title="Flood Maps"><FloodLevels /></Page>} />
          <Route path="/flood-forecast" element={<Page title="Flood Forecasting"><FloodForecast /></Page>} />
          <Route path="/flood-events" element={<Page title="Flood Events"><FloodEvents /></Page>} />
          <Route path="/suicide-basin" element={<Page title="Suicide Basin"><SuicideBasin /></Page>} />
          <Route path="/feedback" element={<Page title="Feedback"><Feedback /></Page>} />
          <Route path="/sb-model" element={<Page title="Suicide Basin 3D model"><SBmodel /></Page>} />
          <Route path="*" element={<Navigate to="/home" />} />
        </Routes>
      </main>

      {!isMinimal && !isFull && <Footer />}
    </div>
  );
};

const App2 = () => (
  <Router>
    <ScrollToHashElement />
    <Layout />
  </Router>
);

export default App2;
