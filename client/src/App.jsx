
import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Home from "./pages/Home";
import AddMedicine from "./pages/AddMedicine";
import Calendar from "./pages/Calendar";
import Medicines from "./pages/Medicines";
import Family from "./pages/Family";
import WastageTrends from "./pages/WastageTrends";

import ExpiryRescue from "./pages/ExpiryRescue";
import MedicinePassport from "./pages/MedicinePassport";
import MedicineQRScanner from "./pages/MedicineQRScanner";
import PrescriptionScanner from "./pages/PrescriptionScanner";
import SmartStorage from "./pages/SmartStorage";
import AIMedicineScanner from "./pages/AIMedicineScanner";

import Login from "./login";
import API_BASE_URL from "./services/api";

import "./App.css";

function AppLayout({ auth, onLogout }) {
  return (
    <div className="app-shell">
      <Sidebar />

      <main className="main-area">
        <Header user={auth.user} onLogout={onLogout} />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/add-medicine" element={<AddMedicine />} />
          <Route path="/family" element={<Family />} />
          <Route path="/wastage-trends" element={<WastageTrends />} />

          <Route path="/expiry-rescue" element={<ExpiryRescue />} />

          <Route
            path="/medicine-passport"
            element={<MedicinePassport />}
          />

          <Route
            path="/medicine-passport/:id"
            element={<MedicinePassport />}
          />

          <Route
            path="/scan-medicine-qr"
            element={<MedicineQRScanner />}
          />

          <Route
            path="/prescription-scanner"
            element={<PrescriptionScanner />}
          />

          <Route
            path="/smart-storage"
            element={<SmartStorage />}
          />

          <Route
            path="/ai-medicine-scanner"
            element={<AIMedicineScanner />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Verify saved login session when the app opens
  useEffect(() => {
    const verifySession = async () => {
      try {
        const savedAuth = JSON.parse(
          localStorage.getItem("medishare_auth") || "null"
        );

        if (!savedAuth?.token) {
          localStorage.removeItem("medishare_auth");
          setAuth(null);
          return;
        }

        const response = await fetch(
          `${API_BASE_URL}/api/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${savedAuth.token}`,
            },
          }
        );

        if (!response.ok) {
          localStorage.removeItem("medishare_auth");
          setAuth(null);
          return;
        }

        const user = await response.json();

        const verifiedAuth = {
          token: savedAuth.token,
          user: {
            id: user._id || user.id,
            name: user.name,
            email: user.email,
            age: user.age,
            weight: user.weight,
            phone: user.phone,
          },
        };

        localStorage.setItem(
          "medishare_auth",
          JSON.stringify(verifiedAuth)
        );

        setAuth(verifiedAuth);

      } catch (error) {
        console.error("Session verification failed:", error);

        localStorage.removeItem("medishare_auth");
        setAuth(null);

      } finally {
        setCheckingSession(false);
      }
    };

    verifySession();
  }, []);

  // Save authentication after login or registration
  const handleAuth = (data) => {
    localStorage.setItem(
      "medishare_auth",
      JSON.stringify(data)
    );

    setAuth(data);
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("medishare_auth");
    setAuth(null);
  };

  if (checkingSession) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        color: "#073F3D",
        background: "#F5F4EF",
        fontSize: "18px"
      }}>
        Checking your MediShare session...
      </div>
    );
  }

  if (!auth) {
    return <Login onAuth={handleAuth} />;
  }

  return (
    <BrowserRouter>
      <AppLayout auth={auth} onLogout={logout} />
    </BrowserRouter>
  );
}

export default App;