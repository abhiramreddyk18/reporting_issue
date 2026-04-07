import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Button from "../components/common/Button.jsx";
import Input from "../components/common/Input.jsx";
import Navbar from "../components/layout/Navbar.jsx";
import useAuth from "../hooks/useAuth.js";
import { getErrorMessage } from "../utils/helpers.js";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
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
      await register(form);
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Registration failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="page-wrap auth-wrap">
        <form className="card auth-card form-stack" onSubmit={handleSubmit}>
          <h1>Create your account</h1>
          <Input id="name" label="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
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
            {isSubmitting ? "Creating..." : "Register"}
          </Button>
          <p className="muted">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default Register;
