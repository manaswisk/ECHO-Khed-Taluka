
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, User, Eye, EyeOff } from "lucide-react";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleLogin(e) {
    e.preventDefault();

    // Demo credentials for the student project
    if (
      username === "manaswi_kamble" &&
      password === "manaswik1209"
    ) {
      sessionStorage.setItem("echoAdminAuthenticated", "true");
      navigate("/admin", { replace: true });
    } else {
      setError("Invalid username or password.");
    }
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-icon">
          <LockKeyhole size={30} />
        </div>

        <h1>Admin Login</h1>
        <p className="admin-login-subtitle">
          ECHO – Khed Taluka Administration
        </p>

        <form onSubmit={handleLogin}>
          <label>Username</label>

          <div className="admin-login-input">
            <User size={18} />
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              required
            />
          </div>

          <label>Password</label>

          <div className="admin-login-input">
            <LockKeyhole size={18} />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p className="admin-login-error">{error}</p>}

          <button type="submit" className="admin-login-submit">
            Login to Dashboard
          </button>
        </form>

        <button
          className="admin-login-back"
          onClick={() => navigate("/")}
          type="button"
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}

export default AdminLogin;
