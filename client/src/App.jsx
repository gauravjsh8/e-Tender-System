import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import RegisterTender from "./pages/TenderRegistration";
import Navbar from "./components/Navbar";
import TendersList from "./pages/TenderList";
import TenderDetails from "./pages/TenderDetails";
import EditTender from "./pages/EditTender";
import SuperAdminUnlockPage from "./pages/AdminUsers";
import SuperadminTenderBids from "./pages/AdminTenderBids";
import SystemClock from "./pages/SystemClock";
import FooterNotice from "./pages/FooterPage";

function App() {
  return (
    <>
      <Router>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/tenders-registration" element={<RegisterTender />} />
          <Route path="/view-tenders" element={<TendersList />} />
          <Route path="/view-tenders" element={<TendersList />} />
          <Route path="/tenders/:id" element={<TenderDetails />} />
          <Route path="/tenders/edit/:id" element={<EditTender />} />
          <Route
            path="/superadmin/unlock-accounts"
            element={<SuperAdminUnlockPage />}
          />
          <Route
            path="/superadmin/tender-bids"
            element={<SuperadminTenderBids />}
          />
        </Routes>
        <SystemClock />
        <FooterNotice />
      </Router>
    </>
  );
}

export default App;
