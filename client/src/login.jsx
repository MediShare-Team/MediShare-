import { useState } from "react";
import "./login.css";
import API_BASE_URL from "./services/api";

const AUTH_URL = `${API_BASE_URL}/api/auth`;
const newMed = () => ({ name: "", dose: "", time: "Morning" });
const newPerson = () => ({ name: "", phone: "", relation: "" });

async function post(path, body) {
  const res = await fetch(`${AUTH_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
  return data;
}

function Logo() {
  return (
    <div className="auth-brand">
      <span className="auth-mark">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 4c-8 0-14 3-14 10a6 6 0 0 0 6 6c7 0 10-8 8-16Z" />
          <path d="M4 21c3-6 7-9 13-12" />
        </svg>
      </span>
      <span><strong>MediShare</strong><small>CARE • SHARE • SAVE</small></span>
    </div>
  );
}

const Field = ({ label, children }) => (
  <label className="auth-field"><span>{label}</span>{children}</label>
);

function Login({ onAuth }) {
  const [mode, setMode] = useState("signin");
  const [step, setStep] = useState(1);
  const [screen, setScreen] = useState("main");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [signin, setSignin] = useState({ email: "", password: "" });
  const [signupOtp, setSignupOtp] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [form, setForm] = useState({
    name: "", password: "", age: "", weight: "", phone: "", email: "",
    medicines: [newMed()],
    routine: {
      wakeTime: "07:00",
      bedTime: "22:00",
      meals: "3",
      reminder: "Morning",
      forgets: "Sometimes"
    },
    family: [newPerson()],
  });

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setRoutine = (k, v) =>
    setForm((f) => ({ ...f, routine: { ...f.routine, [k]: v } }));

  const editRow = (key, i, field, v) =>
    set(key, form[key].map((row, j) =>
      j === i ? { ...row, [field]: v } : row
    ));

  const removeRow = (key, i) =>
    set(key, form[key].filter((_, j) => j !== i));

  const switchMode = (m) => {
    setMode(m);
    setScreen("main");
    setError("");
    setNotice("");
    setStep(1);
    setSignupOtp("");
  };

  const validate = () => {
    if (step === 1) {
      if (!form.name.trim() || form.password.length < 6)
        return "Enter your name and a password of at least 6 characters.";
      if (!form.age || !form.weight)
        return "Please add your age and weight.";
      if (form.phone.replace(/\D/g, "").length < 10)
        return "Enter a valid 10-digit phone number.";
      if (!/^\S+@\S+\.\S+$/.test(form.email))
        return "Enter a valid email address.";
    }

    if (step === 3 && !form.family.some((f) => f.name.trim() && f.phone.trim()))
      return "Add at least one family member with a phone number.";

    return "";
  };

  const handleSignin = async (e) => {
    e.preventDefault();

    if (!signin.email.trim() || !signin.password)
      return setError("Enter your email and password.");

    setBusy(true);
    setError("");

    try {
      onAuth(await post("/login", signin));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();

    const problem = validate();
    if (problem) return setError(problem);

    setError("");
    setNotice("");

    if (step < 3) {
      setStep(step + 1);
      return;
    }

    setBusy(true);

    try {
      const result = await post("/register", {
        ...form,
        age: Number(form.age),
        weight: Number(form.weight),
        medicines: form.medicines.filter((m) => m.name.trim()),
        family: form.family.filter((f) => f.name.trim()),
      });

      setScreen("signupOtp");
      setNotice(result.message || "OTP sent. Please check your email.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSignupOtp = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(signupOtp))
      return setError("Enter the six-digit OTP sent to your email.");

    setBusy(true);
    setError("");

    try {
      const result = await post("/verify-signup-otp", {
        email: form.email.trim().toLowerCase(),
        otp: signupOtp
      });
      onAuth(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();

    if (!/^\S+@\S+\.\S+$/.test(resetEmail))
      return setError("Enter a valid email address.");

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await post("/forgot-password", {
        email: resetEmail.trim().toLowerCase()
      });

      setScreen("resetPassword");
      setNotice(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!/^\d{6}$/.test(resetOtp))
      return setError("Enter the six-digit OTP sent to your email.");

    if (newPassword.length < 6)
      return setError("Your new password must contain at least 6 characters.");

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const result = await post("/reset-password", {
        email: resetEmail.trim().toLowerCase(),
        otp: resetOtp,
        newPassword
      });

      setNotice(result.message || "Password reset successfully. You can now sign in.");
      setScreen("main");
      setMode("signin");
      setSignin({ email: resetEmail.trim().toLowerCase(), password: "" });
      setResetOtp("");
      setNewPassword("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const backToMain = () => {
    setScreen("main");
    setError("");
    setNotice("");
  };

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <Logo />
        <h1>Every pill used on time. Nothing left to waste.</h1>
        <p>Track your medicines, keep your family in the loop, and dispose of unused medicine safely.</p>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          {screen === "main" && (
            <div className="auth-tabs" role="tablist">
              <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => switchMode("signin")}>Sign in</button>
              <button type="button" role="tab" aria-selected={mode === "new"} onClick={() => switchMode("new")}>New login</button>
            </div>
          )}

          {screen === "main" && mode === "signin" && (
            <form onSubmit={handleSignin}>
              <h2>Welcome back</h2>
              <Field label="Email">
                <input
                  type="email"
                  value={signin.email}
                  autoComplete="username"
                  onChange={(e) => setSignin({ ...signin, email: e.target.value })}
                />
              </Field>
              <Field label="Password">
                <input
                  type="password"
                  value={signin.password}
                  autoComplete="current-password"
                  onChange={(e) => setSignin({ ...signin, password: e.target.value })}
                />
              </Field>

              <button
                type="button"
                className="auth-link auth-forgot"
                onClick={() => {
                  setResetEmail(signin.email);
                  setScreen("forgotPassword");
                  setError("");
                  setNotice("");
                }}
              >
                Forgot Password?
              </button>

              {notice && <p className="auth-success" role="status">{notice}</p>}
              <p className="auth-error" role="alert">{error}</p>
              <button className="auth-btn" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </button>
            </form>
          )}

          {screen === "main" && mode === "new" && (
            <form onSubmit={handleNext}>
              <div className="auth-steps" aria-label={`Step ${step} of 3`}>
                {[1, 2, 3].map((n) => (
                  <span key={n} className={n <= step ? "on" : ""} />
                ))}
              </div>

              {step === 1 && (
                <>
                  <h2>About you</h2>
                  <Field label="Name">
                    <input value={form.name} onChange={(e) => set("name", e.target.value)} />
                  </Field>
                  <Field label="Password">
                    <input type="password" value={form.password} autoComplete="new-password" onChange={(e) => set("password", e.target.value)} />
                  </Field>
                  <div className="auth-row">
                    <Field label="Age">
                      <input type="number" min="1" max="120" value={form.age} onChange={(e) => set("age", e.target.value)} />
                    </Field>
                    <Field label="Weight (kg)">
                      <input type="number" min="1" value={form.weight} onChange={(e) => set("weight", e.target.value)} />
                    </Field>
                  </div>
                  <Field label="Phone number">
                    <input type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                  </Field>
                  <Field label="Email id">
                    <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
                  </Field>
                </>
              )}

              {step === 2 && (
                <>
                  <h2>Your medicines</h2>
                  {form.medicines.map((m, i) => (
                    <div className="auth-item" key={i}>
                      <input placeholder="Medicine name" aria-label="Medicine name" value={m.name} onChange={(e) => editRow("medicines", i, "name", e.target.value)} />
                      <input placeholder="Dose, e.g. 500 mg" aria-label="Dose" value={m.dose} onChange={(e) => editRow("medicines", i, "dose", e.target.value)} />
                      <select aria-label="When" value={m.time} onChange={(e) => editRow("medicines", i, "time", e.target.value)}>
                        {["Morning", "Afternoon", "Evening", "Night"].map((t) => <option key={t}>{t}</option>)}
                      </select>
                      {form.medicines.length > 1 && (
                        <button type="button" className="auth-link" onClick={() => removeRow("medicines", i)}>Remove</button>
                      )}
                    </div>
                  ))}

                  <button type="button" className="auth-btn ghost" onClick={() => set("medicines", [...form.medicines, newMed()])}>
                    + Add another medicine
                  </button>

                  <h3>Daily routine</h3>
                  <div className="auth-row">
                    <Field label="Wake-up time">
                      <input type="time" value={form.routine.wakeTime} onChange={(e) => setRoutine("wakeTime", e.target.value)} />
                    </Field>
                    <Field label="Bedtime">
                      <input type="time" value={form.routine.bedTime} onChange={(e) => setRoutine("bedTime", e.target.value)} />
                    </Field>
                  </div>
                  <div className="auth-row">
                    <Field label="Meals a day">
                      <select value={form.routine.meals} onChange={(e) => setRoutine("meals", e.target.value)}>
                        {["1", "2", "3", "4+"].map((x) => <option key={x}>{x}</option>)}
                      </select>
                    </Field>
                    <Field label="Best time for reminders">
                      <select value={form.routine.reminder} onChange={(e) => setRoutine("reminder", e.target.value)}>
                        {["Morning", "Afternoon", "Evening", "Night"].map((x) => <option key={x}>{x}</option>)}
                      </select>
                    </Field>
                  </div>
                  <Field label="Do you forget to take medicine?">
                    <select value={form.routine.forgets} onChange={(e) => setRoutine("forgets", e.target.value)}>
                      {["Never", "Sometimes", "Often"].map((x) => <option key={x}>{x}</option>)}
                    </select>
                  </Field>
                </>
              )}

              {step === 3 && (
                <>
                  <h2>Close family contacts</h2>
                  <p className="auth-note">We can alert them if you miss important doses.</p>
                  {form.family.map((f, i) => (
                    <div className="auth-item" key={i}>
                      <input placeholder="Name" aria-label="Family member name" value={f.name} onChange={(e) => editRow("family", i, "name", e.target.value)} />
                      <input type="tel" placeholder="Phone number" aria-label="Family member phone" value={f.phone} onChange={(e) => editRow("family", i, "phone", e.target.value)} />
                      <input placeholder="Relation, e.g. Son" aria-label="Relation" value={f.relation} onChange={(e) => editRow("family", i, "relation", e.target.value)} />
                      {form.family.length > 1 && (
                        <button type="button" className="auth-link" onClick={() => removeRow("family", i)}>Remove</button>
                      )}
                    </div>
                  ))}
                  <button type="button" className="auth-btn ghost" onClick={() => set("family", [...form.family, newPerson()])}>
                    + Add another person
                  </button>
                </>
              )}

              <p className="auth-error" role="alert">{error}</p>
              <div className="auth-actions">
                {step > 1 && (
                  <button type="button" className="auth-btn ghost" onClick={() => { setError(""); setStep(step - 1); }}>
                    Back
                  </button>
                )}
                <button className="auth-btn" disabled={busy}>
                  {step < 3 ? "Next" : busy ? "Sending OTP…" : "Create account"}
                </button>
              </div>
            </form>
          )}

          {screen === "signupOtp" && (
            <form onSubmit={handleSignupOtp}>
              <h2>Verify your email</h2>
              <p className="auth-note">
                We sent a six-digit OTP to <strong>{form.email}</strong>. It is valid for 5 minutes.
              </p>
              <Field label="Six-digit OTP">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength="6"
                  value={signupOtp}
                  onChange={(e) => setSignupOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </Field>
              {notice && <p className="auth-success" role="status">{notice}</p>}
              <p className="auth-error" role="alert">{error}</p>
              <button className="auth-btn" disabled={busy}>
                {busy ? "Verifying…" : "Verify Email"}
              </button>
              <button type="button" className="auth-btn ghost" onClick={() => { setScreen("main"); setMode("new"); setStep(1); setError(""); }}>
                Back to signup
              </button>
            </form>
          )}

          {screen === "forgotPassword" && (
            <form onSubmit={handleForgotRequest}>
              <h2>Forgot password?</h2>
              <p className="auth-note">Enter the email address linked to your MediShare account.</p>
              <Field label="Email">
                <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} />
              </Field>
              <p className="auth-error" role="alert">{error}</p>
              <button className="auth-btn" disabled={busy}>
                {busy ? "Sending OTP…" : "Send reset OTP"}
              </button>
              <button type="button" className="auth-btn ghost" onClick={backToMain}>
                Back to sign in
              </button>
            </form>
          )}

          {screen === "resetPassword" && (
            <form onSubmit={handleResetPassword}>
              <h2>Reset your password</h2>
              <p className="auth-note">
                If an account exists for <strong>{resetEmail}</strong>, a reset OTP has been sent. It is valid for 5 minutes.
              </p>
              <Field label="Six-digit OTP">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength="6"
                  value={resetOtp}
                  onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                />
              </Field>
              <Field label="New password">
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </Field>
              <p className="auth-error" role="alert">{error}</p>
              <button className="auth-btn" disabled={busy}>
                {busy ? "Resetting password…" : "Reset password"}
              </button>
              <button type="button" className="auth-btn ghost" onClick={backToMain}>
                Back to sign in
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

export default Login;
