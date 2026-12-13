import { useState } from "react";
import { ArrowRight, GraduationCap, Store } from "lucide-react";
import Brand from "@/components/Brand";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/lib/toast";
import { usePageTitle } from "@/lib/usePageTitle";

export default function AuthPage() {
  const { login, register, registerOwner } = useAuth();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "register">("login");
  usePageTitle(mode === "login" ? "Sign in" : "Create account");
  const [accountType, setAccountType] = useState<"student" | "owner">("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setStudentId("");
    setError("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else if (accountType === "owner") {
        await registerOwner({ name, email, password, phone: phone || undefined });
      } else {
        await register({ name, email, password, phone: phone || undefined, studentId: studentId.trim() });
      }
      toast(mode === "login" ? "Signed in" : "Account created");
    } catch (err: unknown) {
      const data = (err as { response?: { data?: { error?: string; errors?: Record<string, unknown> } } })?.response
        ?.data;
      let validationMsg = "";
      for (const value of Object.values(data?.errors || {})) {
        const first = (value as { _errors?: string[] })?._errors?.[0];
        if (first) {
          validationMsg = first;
          break;
        }
      }
      const serverMsg = data?.error || validationMsg || (err as { message?: string })?.message;
      const status = (err as { response?: { status?: number } })?.response?.status;
      const code = (err as { code?: string })?.code;
      const waking = status === 502 || status === 503 || status === 504 || code === "ECONNABORTED";
      if (waking) {
        setError("The server is waking up. Please wait about a minute and try again.");
      } else if (!serverMsg) {
        setError("Something went wrong. Please try again.");
      } else if (serverMsg.toLowerCase().includes("network") || serverMsg.toLowerCase().includes("failed to fetch")) {
        setError("Could not reach the server. Check your connection and try again.");
      } else {
        setError(serverMsg);
      }
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    resetForm();
    setMode(mode === "login" ? "register" : "login");
  };

  return (
    <div className="auth">
      <section className="auth-left">
        <div className="auth-left-inner">
          <Brand />
          <div className="auth-copy">
            <h1>Skip the counter queue between classes</h1>
            <p>Order ahead from your campus canteen, pay online or from your wallet, and pick up when your token is called.</p>
            <div className="auth-photo-wrap">
              <img
                src="/images/login-food.jpg"
                alt="Fresh campus canteen meal"
                className="auth-photo"
                onError={(e) => {
                  e.currentTarget.parentElement?.classList.add("is-missing");
                }}
              />
            </div>
            <div className="auth-ticket-preview" aria-hidden="true">
              <div className="auth-ticket-head">
                <div>
                  <span className="auth-ticket-canteen">Main Canteen</span>
                  <span className="auth-ticket-sub">Counter pickup</span>
                </div>
                <span className="auth-ticket-status">Ready</span>
              </div>
              <div className="auth-ticket-body">
                <span className="auth-ticket-number">#014</span>
                <div className="auth-ticket-items">
                  <strong>Masala Dosa × 1, Filter Coffee × 1</strong>
                  <span>Paid via Wallet · ₹75</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="auth-right">
        <div className="card">
          <div className="mobile-brand">
            <Brand />
          </div>
          <h2>{mode === "login" ? "Sign in" : "Create your account"}</h2>
          <p className="muted">
            {mode === "login"
              ? "Use your email and password to order or manage a canteen"
              : accountType === "owner"
                ? "Set up an owner account to manage your canteen"
                : "Set up a student account to order from campus canteens"}
          </p>

          {mode === "register" && (
            <div className="roles">
              <button
                type="button"
                className={accountType === "student" ? "on" : ""}
                onClick={() => setAccountType("student")}
              >
                <GraduationCap size={16} strokeWidth={1.75} aria-hidden="true" /> Student
              </button>
              <button
                type="button"
                className={accountType === "owner" ? "on" : ""}
                onClick={() => setAccountType("owner")}
              >
                <Store size={16} strokeWidth={1.75} aria-hidden="true" /> Canteen owner
              </button>
            </div>
          )}

          <form onSubmit={submit}>
            {mode === "register" && (
              <>
                <label>
                  Full name
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={accountType === "owner" ? "Owner name" : "Your name"}
                    required
                  />
                </label>
                <label>
                  Phone (optional)
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional"
                  />
                </label>
                {accountType === "student" && (
                  <label>
                    Student ID
                    <input
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. 22CS1042"
                      maxLength={40}
                      required
                    />
                  </label>
                )}
              </>
            )}
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "At least 6 characters" : "Password"}
                required
                minLength={mode === "register" ? 6 : undefined}
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="primary full" disabled={busy}>
              {busy
                ? mode === "login"
                  ? "Signing in…"
                  : "Creating account…"
                : mode === "login"
                  ? "Sign in"
                  : accountType === "owner"
                    ? "Create owner account"
                    : "Create account"}
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </form>
          <div className="switch">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button onClick={switchMode}>{mode === "login" ? "Sign up" : "Sign in"}</button>
          </div>
          {mode === "register" && accountType === "owner" && (
            <div className="auth-note">
              Owner accounts manage canteens and menus. Platform admin accounts are issued separately.
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
