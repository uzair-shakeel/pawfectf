import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import { FiLoader } from "react-icons/fi";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // First, try to authenticate with the backend
      const API_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
      const response = await fetch(`${API_URL}/auth/signin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.token) {
        // Store the real JWT token
        localStorage.setItem("adminLoggedIn", "true");
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem(
          "adminUser",
          JSON.stringify({
            email: data.user.email,
            name: `${data.user.firstName} ${data.user.lastName}`,
            role: data.user.role,
            id: data.user._id,
          })
        );
        toast.success("Welcome to Rafraf Admin!");
        window.location.href = "/";
      } else {
        // Fallback to hardcoded credentials for demo
        if (email === "admin@pawfect.com" && password === "admin123") {
          localStorage.setItem("adminLoggedIn", "true");
          localStorage.setItem("adminToken", "demo-token");
          localStorage.setItem(
            "adminUser",
            JSON.stringify({
              email: "admin@pawfect.com",
              name: "Admin User",
              role: "admin",
              id: "demo-admin",
            })
          );
          toast.success("Welcome to Pawfect Admin! (Demo Mode)");
          window.location.href = "/";
        } else {
          toast.error("Invalid credentials! Use admin@pawfect.com / admin123");
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      // Fallback to hardcoded credentials
      if (email === "admin@pawfect.com" && password === "admin123") {
        localStorage.setItem("adminLoggedIn", "true");
        localStorage.setItem("adminToken", "demo-token");
        localStorage.setItem(
          "adminUser",
          JSON.stringify({
            email: "admin@pawfect.com",
            name: "Admin User",
            role: "admin",
            id: "demo-admin",
          })
        );
        toast.success("Welcome to Rafraf Admin! (Demo Mode)");
        window.location.href = "/";
      } else {
        toast.error("Failed to connect to server. Check your backend connection.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div
        className="auth-form-panel"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="dash-brand" style={{ padding: 0 }}>
          rafraf<span>.</span>
        </div>
        <h1>Admin sign in</h1>
        <p className="auth-intro">Sign in to manage pets, people, and care on Rafraf.</p>

        <form onSubmit={handleLogin} className="auth-form">
          <div className="auth-field">
            <label htmlFor="admin-email">Email</label>
            <div className="auth-input-wrap">
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@pawfect.com"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="admin-password">Password</label>
            <div className="auth-input-wrap">
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? <FiLoader className="animate-spin" /> : "Sign in"}
          </button>
        </form>

        <p className="auth-note">
          Demo: admin@pawfect.com / admin123
        </p>
      </motion.div>
    </div>
  );
};

export default LoginPage;
