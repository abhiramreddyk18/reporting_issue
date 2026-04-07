import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import useAuth from "../hooks/useAuth.js";
import { getErrorMessage } from "../utils/helpers.js";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const data = await login(form);
      const nextPath = data.user.role === "admin" ? "/admin" : location.state?.from?.pathname || "/dashboard";
      navigate(nextPath, { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Login failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap auth-wrap">
        <form className="card auth-card form-stack" onSubmit={handleSubmit}>
          <h1>Welcome back</h1>
          <Input id="email" label="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <Input
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
          />
          {error ? <div className="error-banner">{error}</div> : null}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </Button>
          <p className="muted">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default Login;
