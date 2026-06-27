import { Route, Routes } from "react-router-dom";
import PublicPage from "./pages/PublicPage/PublicPage";
import Home from "./pages/Home/Home";
import Dashboard from "./pages/Dashboard/Dashboard";
import Auth from "./pages/Auth/Auth";
import Register from "./pages/Auth/components/Register/Register";
import Login from "./pages/Auth/components/Login/Login";
import { useEffect } from "react";

function App() {
  useEffect(() => {
    document.documentElement.dataset.theme =
      localStorage.getItem("theme") === "dark" ? "dark" : "light";
  }, []);

  return (
    <Routes>
      <Route path="/" element={<PublicPage />} />
      <Route path="/auth" element={<Auth />}>
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
      </Route>

      <Route path="/home" element={<Home />} />
      <Route path="/dashboard" element={<Dashboard />} />
    </Routes>
  );
}
export default App;
