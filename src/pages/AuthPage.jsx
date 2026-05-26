import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Mail, Phone, ShieldCheck, User } from "lucide-react";
import { useAuth } from "../contexts/useAuth";

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());

const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { register, login } = useAuth();

  const returnTo = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get("returnTo") || "/dashboard";
  }, [location.search]);

  const [mode, setMode] = useState("register");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();

    if (mode === "register") {
      if (!trimmedName) return setError("Full Name is required.");
      if (!validateEmail(trimmedEmail)) return setError("Enter a valid email address.");
      if (!/^\d{10}$/.test(trimmedPhone)) return setError("Enter a valid 10-digit phone number.");
      if (password.length < 6) return setError("Password must be at least 6 characters.");
      if (password !== confirmPassword) return setError("Passwords do not match.");
      setBusy(true);
      try {
        await new Promise((r) => setTimeout(r, 900));
        await register({ fullName: trimmedName, email: trimmedEmail, phone: trimmedPhone, password });
        navigate(returnTo, { replace: true });
      } catch (err) {
        setError(err?.message || "Registration failed.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!validateEmail(trimmedEmail)) return setError("Enter a valid email address.");
    if (!password) return setError("Password is required.");
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 700));
      await login({ email: trimmedEmail, password });
      navigate(returnTo, { replace: true });
    } catch (err) {
      setError(err?.message || "Login failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-[85vh] overflow-hidden bg-gradient-to-b from-white to-slate-50 px-6 py-16">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 left-24 h-[460px] w-[460px] rounded-full bg-indigo-600/10 blur-[120px]" />

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="rounded-[2.8rem] border border-slate-200 bg-white/80 p-10 shadow-sm backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
                <ShieldCheck size={16} className="text-blue-600" />
                Secure access • AI-assisted onboarding
              </div>
              <h1 className="mt-5 text-3xl font-black tracking-tight text-slate-900">
                {mode === "register" ? "Create your account" : "Welcome back"}
              </h1>
              <p className="mt-2 text-slate-600">
                Enterprise-grade UI, demo authentication, fully connected flow.
              </p>
            </div>

            <div className="hidden lg:block">
              <span className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-sm">
                Premium AI
              </span>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {mode === "register" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700">Full Name</span>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500"
                      placeholder="e.g. Aarav Sharma"
                    />
                  </div>
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700">Phone Number</span>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/[^\d]/g, "").slice(0, 10))}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500"
                      placeholder="10-digit number"
                      inputMode="numeric"
                    />
                  </div>
                </label>
              </div>
            )}

            <label className="space-y-2 block">
              <span className="text-xs font-semibold text-slate-700">Email</span>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500"
                  placeholder="you@company.com"
                />
              </div>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-xs font-semibold text-slate-700">Password</span>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500"
                    placeholder="••••••"
                  />
                </div>
              </label>

              {mode === "register" ? (
                <label className="space-y-2">
                  <span className="text-xs font-semibold text-slate-700">Confirm Password</span>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      type="password"
                      className="w-full rounded-2xl border border-slate-200 bg-white px-12 py-4 text-sm font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-blue-500"
                      placeholder="••••••"
                    />
                  </div>
                </label>
              ) : (
                <div className="flex items-end justify-end">
                  <Link to="/" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                    Forgot password?
                  </Link>
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              disabled={busy}
              className="relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-sm font-bold text-white shadow-sm transition hover:opacity-95 disabled:opacity-70"
            >
              {busy ? (
                <span className="inline-flex items-center justify-center gap-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/90 [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/90 [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-white/90" />
                  <span className="ml-2">Securing your portal…</span>
                </span>
              ) : (
                <span>{mode === "register" ? "Create Account" : "Login"}</span>
              )}
            </button>

            <div className="text-center text-sm font-medium text-slate-600">
              {mode === "register" ? (
                <>
                  Already have an account?{" "}
                  <button type="button" onClick={() => setMode("login")} className="font-bold text-blue-600">
                    Login
                  </button>
                </>
              ) : (
                <>
                  New to Agile Insurance?{" "}
                  <button type="button" onClick={() => setMode("register")} className="font-bold text-blue-600">
                    Create Account
                  </button>
                </>
              )}
            </div>
          </form>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="rounded-[2.8rem] border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-10 text-white shadow-[0_40px_120px_rgba(2,6,23,0.35)]"
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white/90">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            AI Insurance Assistant • Live demo
          </div>
          <h2 className="mt-6 text-3xl font-black tracking-tight">A futuristic portal built for trust.</h2>
          <p className="mt-3 max-w-xl text-white/70">
            Register once and unlock a complete premium flow — browse categories, filter and compare plans, checkout
            securely, see a payment success animation, then land in a modern enterprise dashboard.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              { title: "AI Recommendations", desc: "Smart badges, policy-fit scoring, and guided plan selection." },
              { title: "Enterprise Dashboard", desc: "Analytics cards, claim tracking, documents vault and more." },
              { title: "Secure Checkout UX", desc: "KYC uploads, trust badges, PCI-DSS messaging and animations." },
              { title: "Responsive + Motion", desc: "Framer Motion transitions, glass UI, premium spacing." },
            ].map((x) => (
              <div key={x.title} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="text-sm font-bold">{x.title}</div>
                <div className="mt-2 text-sm text-white/70">{x.desc}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthPage;
