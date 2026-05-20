import { useState, useEffect, useContext, createContext, useRef } from "react";

// ─── CONTEXT ─────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const VEHICLES = [
  { id: "v1", name: "Swift Dzire", type: "Sedan", image: "🚗", seats: 4, ac: true, perKm: 14, driverFood: 300, serviceCharge: 200, tollCharge: 150, nightCharge: 200, description: "Comfortable sedan for city & highway trips", color: "#e8f4fd" },
  { id: "v2", name: "Toyota Innova", type: "SUV", image: "🚙", seats: 7, ac: true, perKm: 20, driverFood: 500, serviceCharge: 300, tollCharge: 200, nightCharge: 300, description: "Spacious SUV perfect for family trips", color: "#fef3e2" },
  { id: "v3", name: "Maruti Ertiga", type: "MPV", image: "🚐", seats: 7, ac: true, perKm: 17, driverFood: 400, serviceCharge: 250, tollCharge: 175, nightCharge: 250, description: "Versatile MPV ideal for group travel", color: "#e8fdf4" },
  { id: "v4", name: "Honda City", type: "Sedan", image: "🏎️", seats: 4, ac: true, perKm: 16, driverFood: 350, serviceCharge: 220, tollCharge: 150, nightCharge: 220, description: "Premium sedan with superior comfort", color: "#fce8fd" },
  { id: "v5", name: "Tempo Traveller", type: "Van", image: "🚌", seats: 12, ac: true, perKm: 28, driverFood: 700, serviceCharge: 500, tollCharge: 300, nightCharge: 400, description: "Large van for group tours & events", color: "#fdf2e8" },
  { id: "v6", name: "Tata Nexon", type: "SUV", image: "🚕", seats: 5, ac: false, perKm: 13, driverFood: 280, serviceCharge: 180, tollCharge: 130, nightCharge: 180, description: "Budget-friendly SUV for everyday trips", color: "#f0f0f0" },
];

const MOCK_USERS = [
  { id: "u1", name: "Admin User", email: "admin@rideease.com", phone: "9876543210", role: "admin", verified: true, password: "admin123", createdAt: "2024-01-01" },
  { id: "u2", name: "Naveen Kumar", email: "naveen@example.com", phone: "9123456789", role: "client", verified: true, password: "pass123", createdAt: "2024-03-15" },
];

const MOCK_BOOKINGS = [
  { id: "b1", userId: "u2", vehicleId: "v2", pickup: "Hyderabad", destination: "Vijayawada", totalKm: 275, tripDate: "2026-05-25", totalAmount: 8225, bookingStatus: "confirmed", paymentStatus: "paid", createdAt: "2026-05-18", nights: 1 },
  { id: "b2", userId: "u2", vehicleId: "v1", pickup: "Hyderabad", destination: "Warangal", totalKm: 148, tripDate: "2026-06-02", totalAmount: 3022, bookingStatus: "pending", paymentStatus: "pending", createdAt: "2026-05-19", nights: 0 },
];

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const calcFare = (vehicle, km, nights = 0) => {
  if (!vehicle || !km) return 0;
  return (vehicle.perKm * km) + vehicle.serviceCharge + vehicle.driverFood + vehicle.tollCharge + (nights * vehicle.nightCharge);
};

const formatCurrency = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;
const formatDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const statusColor = (s) => ({ confirmed: "#16a34a", pending: "#d97706", cancelled: "#dc2626", completed: "#0ea5e9" }[s] || "#6b7280");
const statusBg = (s) => ({ confirmed: "#f0fdf4", pending: "#fffbeb", cancelled: "#fef2f2", completed: "#f0f9ff" }[s] || "#f9fafb");

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ toasts, dismiss }) {
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} onClick={() => dismiss(t.id)} style={{
          background: t.type === "error" ? "#fef2f2" : t.type === "success" ? "#f0fdf4" : "#eff6ff",
          border: `1px solid ${t.type === "error" ? "#fca5a5" : t.type === "success" ? "#86efac" : "#93c5fd"}`,
          color: t.type === "error" ? "#dc2626" : t.type === "success" ? "#16a34a" : "#2563eb",
          padding: "12px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12)", minWidth: 260, maxWidth: 340,
          display: "flex", alignItems: "center", gap: 10, animation: "slideIn 0.3s ease"
        }}>
          <span style={{ fontSize: 18 }}>{t.type === "error" ? "⚠️" : t.type === "success" ? "✅" : "ℹ️"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function Modal({ title, children, onClose, width = 480 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "28px 32px", width: "100%", maxWidth: width, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#1e293b" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "#f1f5f9", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── INPUT ────────────────────────────────────────────────────────────────────
function Input({ label, error, style, ...props }) {
  return (
    <div style={{ marginBottom: 16, ...style }}>
      {label && <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>{label}</label>}
      <input {...props} style={{
        width: "100%", padding: "10px 14px", borderRadius: 8, border: `1.5px solid ${error ? "#fca5a5" : "#e2e8f0"}`,
        fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit",
        background: "#fafafa", color: "#1e293b", transition: "border 0.2s",
        ...(props.style || {})
      }} />
      {error && <span style={{ fontSize: 12, color: "#dc2626", marginTop: 4, display: "block" }}>{error}</span>}
    </div>
  );
}

function Select({ label, children, error, ...props }) {
  return (
    <div style={{ marginBottom: 16 }}>
      {label && <label style={{ display: "block", marginBottom: 6, fontSize: 13, fontWeight: 600, color: "#374151" }}>{label}</label>}
      <select {...props} style={{
        width: "100%", padding: "10px 14px", borderRadius: 8, border: `1.5px solid ${error ? "#fca5a5" : "#e2e8f0"}`,
        fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit",
        background: "#fafafa", color: "#1e293b", cursor: "pointer"
      }}>
        {children}
      </select>
      {error && <span style={{ fontSize: 12, color: "#dc2626", marginTop: 4, display: "block" }}>{error}</span>}
    </div>
  );
}

function Btn({ children, variant = "primary", size = "md", loading, style, ...props }) {
  const base = { border: "none", borderRadius: 8, cursor: loading ? "not-allowed" : "pointer", fontWeight: 600, fontFamily: "inherit", transition: "all 0.15s", display: "inline-flex", alignItems: "center", gap: 8, ...style };
  const variants = {
    primary: { background: "#1d4ed8", color: "#fff", boxShadow: "0 2px 8px rgba(29,78,216,0.3)" },
    secondary: { background: "#f1f5f9", color: "#374151", border: "1.5px solid #e2e8f0" },
    danger: { background: "#dc2626", color: "#fff" },
    success: { background: "#16a34a", color: "#fff" },
    ghost: { background: "transparent", color: "#374151", border: "1.5px solid #e2e8f0" },
  };
  const sizes = { sm: { padding: "6px 14px", fontSize: 13 }, md: { padding: "10px 20px", fontSize: 14 }, lg: { padding: "13px 28px", fontSize: 16 } };
  return (
    <button {...props} disabled={loading || props.disabled} style={{ ...base, ...variants[variant], ...sizes[size] }}>
      {loading ? <span style={{ display: "inline-block", width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> : null}
      {children}
    </button>
  );
}

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
function AuthLayout({ children, title, subtitle }) {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #0ea5e9 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>🚗</div>
          <h1 style={{ color: "#fff", margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: -0.5 }}>RideEase</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", margin: "4px 0 0", fontSize: 14 }}>Premium Car Booking Service</p>
        </div>
        <div style={{ background: "#fff", borderRadius: 20, padding: "32px 36px", boxShadow: "0 24px 60px rgba(0,0,0,0.25)" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{title}</h2>
          <p style={{ margin: "0 0 24px", color: "#64748b", fontSize: 14 }}>{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function LoginPage() {
  const { login, setPage, addToast } = useContext(AppContext);
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async () => {
    const errs = {};
    if (!form.email) errs.email = "Email is required";
    if (!form.password) errs.password = "Password is required";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    const user = MOCK_USERS.find(u => u.email === form.email && u.password === form.password);
    if (user) {
      login(user);
      addToast(`Welcome back, ${user.name.split(" ")[0]}! 👋`, "success");
    } else {
      addToast("Invalid credentials. Try admin@rideease.com / admin123", "error");
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your account">
      <Input label="Email Address" type="email" placeholder="you@example.com" value={form.email} error={errors.email}
        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
      <Input label="Password" type="password" placeholder="••••••••" value={form.password} error={errors.password}
        onChange={e => setForm(f => ({ ...f, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: -8, marginBottom: 20 }}>
        <button onClick={() => setPage("forgot")} style={{ background: "none", border: "none", color: "#1d4ed8", fontSize: 13, cursor: "pointer", fontWeight: 500 }}>Forgot password?</button>
      </div>
      <Btn onClick={handleSubmit} loading={loading} style={{ width: "100%" }} size="lg">Sign In</Btn>
      <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" }}>
        Don't have an account? <button onClick={() => setPage("signup")} style={{ background: "none", border: "none", color: "#1d4ed8", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>Create one</button>
      </div>
      <div style={{ marginTop: 20, padding: "12px 16px", background: "#f8faff", borderRadius: 8, border: "1px solid #dbeafe" }}>
        <p style={{ margin: 0, fontSize: 12, color: "#3b82f6", fontWeight: 500 }}>Demo Accounts:</p>
        <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>Admin: admin@rideease.com / admin123</p>
        <p style={{ margin: "2px 0 0", fontSize: 12, color: "#64748b" }}>Client: naveen@example.com / pass123</p>
      </div>
    </AuthLayout>
  );
}

function SignupPage() {
  const { setPage, addToast, setOtpEmail } = useContext(AppContext);
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) errs.email = "Valid email required";
    if (!form.phone.match(/^\d{10}$/)) errs.phone = "Valid 10-digit phone required";
    if (form.password.length < 6) errs.password = "Password must be 6+ characters";
    if (form.password !== form.confirm) errs.confirm = "Passwords do not match";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    setOtpEmail(form.email);
    addToast(`OTP sent to ${form.email} 📧`, "success");
    setPage("verify-otp");
    setLoading(false);
  };

  const f = (key) => ({ value: form[key], error: errors[key], onChange: e => setForm(p => ({ ...p, [key]: e.target.value }) ) });
  return (
    <AuthLayout title="Create Account" subtitle="Join RideEase for premium travel">
      <Input label="Full Name" placeholder="Naveen Kumar" {...f("name")} />
      <Input label="Email Address" type="email" placeholder="you@example.com" {...f("email")} />
      <Input label="Phone Number" type="tel" placeholder="9876543210" {...f("phone")} />
      <Input label="Password" type="password" placeholder="Min 6 characters" {...f("password")} />
      <Input label="Confirm Password" type="password" placeholder="Repeat password" {...f("confirm")} />
      <Btn onClick={handleSubmit} loading={loading} style={{ width: "100%" }} size="lg">Create Account</Btn>
      <div style={{ textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" }}>
        Already have an account? <button onClick={() => setPage("login")} style={{ background: "none", border: "none", color: "#1d4ed8", cursor: "pointer", fontWeight: 600, fontSize: 14 }}>Sign in</button>
      </div>
    </AuthLayout>
  );
}

function VerifyOtpPage() {
  const { setPage, login, addToast, otpEmail } = useContext(AppContext);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const refs = Array.from({ length: 6 }, () => useRef());

  const handleChange = (i, v) => {
    if (!/^\d?$/.test(v)) return;
    const next = [...otp]; next[i] = v; setOtp(next);
    if (v && i < 5) refs[i + 1].current?.focus();
  };
  const handleKeyDown = (i, e) => { if (e.key === "Backspace" && !otp[i] && i > 0) refs[i - 1].current?.focus(); };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < 6) { addToast("Please enter all 6 digits", "error"); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 700));
    // demo: any 6-digit OTP works
    const newUser = { id: "u3", name: "New User", email: otpEmail, phone: "", role: "client", verified: true, createdAt: new Date().toISOString() };
    login(newUser);
    addToast("Email verified! Welcome to RideEase 🎉", "success");
    setLoading(false);
  };

  return (
    <AuthLayout title="Verify Email" subtitle={`Enter the 6-digit OTP sent to ${otpEmail}`}>
      <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 28 }}>
        {otp.map((v, i) => (
          <input key={i} ref={refs[i]} value={v} maxLength={1} onChange={e => handleChange(i, e.target.value)} onKeyDown={e => handleKeyDown(i, e)}
            style={{ width: 48, height: 54, textAlign: "center", fontSize: 22, fontWeight: 700, borderRadius: 10, border: "2px solid #e2e8f0", outline: "none", color: "#1d4ed8", background: "#f8faff" }} />
        ))}
      </div>
      <Btn onClick={handleVerify} loading={loading} style={{ width: "100%" }} size="lg">Verify OTP</Btn>
      <div style={{ textAlign: "center", marginTop: 16 }}>
        <button onClick={() => addToast("New OTP sent!", "success")} style={{ background: "none", border: "none", color: "#1d4ed8", fontSize: 13, cursor: "pointer", fontWeight: 500 }}>Resend OTP</button>
        {" · "}
        <button onClick={() => setPage("login")} style={{ background: "none", border: "none", color: "#64748b", fontSize: 13, cursor: "pointer" }}>Back to Login</button>
      </div>
    </AuthLayout>
  );
}

function ForgotPage() {
  const { setPage, addToast } = useContext(AppContext);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!email) { addToast("Enter your email first", "error"); return; }
    await new Promise(r => setTimeout(r, 600));
    setSent(true);
    addToast("Password reset link sent!", "success");
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your email to receive a reset link">
      {sent ? (
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📬</div>
          <p style={{ color: "#374151", fontWeight: 600 }}>Check your inbox!</p>
          <p style={{ color: "#64748b", fontSize: 14 }}>Reset link sent to <strong>{email}</strong></p>
          <Btn onClick={() => setPage("login")} style={{ marginTop: 16 }}>Back to Login</Btn>
        </div>
      ) : (
        <>
          <Input label="Email Address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
          <Btn onClick={handleSubmit} style={{ width: "100%" }} size="lg">Send Reset Link</Btn>
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button onClick={() => setPage("login")} style={{ background: "none", border: "none", color: "#64748b", fontSize: 13, cursor: "pointer" }}>← Back to Login</button>
          </div>
        </>
      )}
    </AuthLayout>
  );
}

// ─── NAV ──────────────────────────────────────────────────────────────────────
function Nav({ activePage }) {
  const { user, logout, setPage } = useContext(AppContext);
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = user?.role === "admin"
    ? [{ id: "admin-dashboard", label: "Dashboard" }, { id: "admin-vehicles", label: "Vehicles" }, { id: "admin-bookings", label: "Bookings" }, { id: "admin-users", label: "Users" }, { id: "admin-analytics", label: "Analytics" }]
    : [{ id: "dashboard", label: "Home" }, { id: "vehicles", label: "Vehicles" }, { id: "book", label: "Book Trip" }, { id: "my-bookings", label: "My Trips" }, { id: "profile", label: "Profile" }];

  return (
    <nav style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 24px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", height: 64, gap: 8 }}>
        <button onClick={() => setPage(user?.role === "admin" ? "admin-dashboard" : "dashboard")} style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", marginRight: 16 }}>
          <span style={{ fontSize: 24 }}>🚗</span>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#1d4ed8", letterSpacing: -0.5 }}>RideEase</span>
          {user?.role === "admin" && <span style={{ background: "#fef3c7", color: "#92400e", fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 6 }}>ADMIN</span>}
        </button>

        <div style={{ display: "flex", gap: 4, flex: 1 }}>
          {links.map(l => (
            <button key={l.id} onClick={() => setPage(l.id)} style={{
              padding: "8px 14px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 500, fontFamily: "inherit",
              background: activePage === l.id ? "#eff6ff" : "transparent",
              color: activePage === l.id ? "#1d4ed8" : "#64748b",
              transition: "all 0.15s"
            }}>{l.label}</button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 14 }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", lineHeight: 1.2 }}>{user?.name?.split(" ")[0]}</span>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>{user?.role}</span>
          </div>
          <Btn variant="ghost" size="sm" onClick={logout}>Sign Out</Btn>
        </div>
      </div>
    </nav>
  );
}

// ─── CLIENT DASHBOARD ─────────────────────────────────────────────────────────
function ClientDashboard() {
  const { user, bookings, setPage } = useContext(AppContext);
  const userBookings = bookings.filter(b => b.userId === user.id);
  const stats = [
    { label: "Total Trips", value: userBookings.length, icon: "🗺️", color: "#eff6ff" },
    { label: "Confirmed", value: userBookings.filter(b => b.bookingStatus === "confirmed").length, icon: "✅", color: "#f0fdf4" },
    { label: "Total Spent", value: formatCurrency(userBookings.reduce((s, b) => s + b.totalAmount, 0)), icon: "💰", color: "#fefce8" },
    { label: "Pending", value: userBookings.filter(b => b.bookingStatus === "pending").length, icon: "⏳", color: "#fff7ed" },
  ];

  const recentBookings = [...userBookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: "#1e293b" }}>Good {new Date().getHours() < 12 ? "Morning" : "Evening"}, {user.name.split(" ")[0]}! 👋</h1>
        <p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 15 }}>Ready for your next adventure?</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: s.color, borderRadius: 14, padding: "20px 24px", border: "1px solid rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#1e293b" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 32 }}>
        <div style={{ background: "linear-gradient(135deg, #1d4ed8, #0ea5e9)", borderRadius: 16, padding: "28px 28px", color: "#fff" }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700 }}>Book Your Next Trip</h3>
          <p style={{ margin: "0 0 20px", opacity: 0.85, fontSize: 14 }}>Choose from our fleet of premium vehicles and travel in comfort.</p>
          <Btn onClick={() => setPage("book")} style={{ background: "#fff", color: "#1d4ed8" }}>Book Now →</Btn>
        </div>
        <div style={{ background: "#f8faff", borderRadius: 16, padding: "28px 28px", border: "1px solid #e2e8f0" }}>
          <h3 style={{ margin: "0 0 8px", fontSize: 18, fontWeight: 700, color: "#1e293b" }}>Browse Vehicles</h3>
          <p style={{ margin: "0 0 20px", color: "#64748b", fontSize: 14 }}>Explore our fleet — sedans, SUVs, MPVs and vans available.</p>
          <Btn onClick={() => setPage("vehicles")} variant="secondary">View Fleet →</Btn>
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#1e293b" }}>Recent Bookings</h2>
          <button onClick={() => setPage("my-bookings")} style={{ background: "none", border: "none", color: "#1d4ed8", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>View All →</button>
        </div>
        {recentBookings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 20px", background: "#f8faff", borderRadius: 14, border: "1px dashed #cbd5e1" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🚗</div>
            <p style={{ color: "#64748b", fontWeight: 500 }}>No bookings yet</p>
            <Btn onClick={() => setPage("book")} size="sm" style={{ marginTop: 8 }}>Book Your First Trip</Btn>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {recentBookings.map(b => <BookingCard key={b.id} booking={b} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── BOOKING CARD ─────────────────────────────────────────────────────────────
function BookingCard({ booking, onCancel }) {
  const v = VEHICLES.find(v => v.id === booking.vehicleId);
  return (
    <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ fontSize: 32, minWidth: 48, textAlign: "center" }}>{v?.image || "🚗"}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
          <span style={{ fontWeight: 700, color: "#1e293b", fontSize: 15 }}>{v?.name}</span>
          <span style={{ fontSize: 12, fontWeight: 600, padding: "2px 10px", borderRadius: 20, background: statusBg(booking.bookingStatus), color: statusColor(booking.bookingStatus) }}>
            {booking.bookingStatus}
          </span>
        </div>
        <div style={{ fontSize: 13, color: "#64748b" }}>
          📍 {booking.pickup} → {booking.destination} · 📅 {formatDate(booking.tripDate)} · 🛣️ {booking.totalKm} km
        </div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontWeight: 800, color: "#1d4ed8", fontSize: 16 }}>{formatCurrency(booking.totalAmount)}</div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{booking.paymentStatus}</div>
        {onCancel && booking.bookingStatus === "pending" && (
          <Btn variant="danger" size="sm" onClick={() => onCancel(booking.id)} style={{ marginTop: 6 }}>Cancel</Btn>
        )}
      </div>
    </div>
  );
}

// ─── VEHICLES PAGE ────────────────────────────────────────────────────────────
function VehiclesPage() {
  const { setPage, setSelectedVehicle } = useContext(AppContext);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const types = ["All", ...new Set(VEHICLES.map(v => v.type))];
  const filtered = VEHICLES.filter(v => (filter === "All" || v.type === filter) && v.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Our Fleet</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Premium vehicles for every journey</p>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search vehicles..." style={{ padding: "8px 16px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none", minWidth: 200 }} />
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{ padding: "8px 16px", borderRadius: 8, border: `1.5px solid ${filter === t ? "#1d4ed8" : "#e2e8f0"}`, background: filter === t ? "#eff6ff" : "#fff", color: filter === t ? "#1d4ed8" : "#374151", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{t}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
        {filtered.map(v => (
          <div key={v.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden", transition: "box-shadow 0.2s" }}>
            <div style={{ background: v.color, padding: "28px 20px", textAlign: "center" }}>
              <div style={{ fontSize: 60 }}>{v.image}</div>
              <h3 style={{ margin: "8px 0 4px", fontSize: 17, fontWeight: 700, color: "#1e293b" }}>{v.name}</h3>
              <span style={{ fontSize: 12, background: "rgba(255,255,255,0.7)", padding: "3px 10px", borderRadius: 20, color: "#374151", fontWeight: 600 }}>{v.type}</span>
            </div>
            <div style={{ padding: "16px 20px" }}>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#64748b" }}>{v.description}</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
                {[
                  ["Per KM", formatCurrency(v.perKm)],
                  ["Seats", `${v.seats} persons`],
                  ["AC", v.ac ? "Yes ❄️" : "No"],
                  ["Service", formatCurrency(v.serviceCharge)],
                  ["Driver Food", formatCurrency(v.driverFood)],
                  ["Night Charge", formatCurrency(v.nightCharge)],
                ].map(([k, val]) => (
                  <div key={k} style={{ background: "#f8faff", padding: "8px 10px", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", marginTop: 2 }}>{val}</div>
                  </div>
                ))}
              </div>
              <Btn onClick={() => { setSelectedVehicle(v); setPage("book"); }} style={{ width: "100%" }} size="sm">Book This Vehicle</Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── BOOK TRIP PAGE ───────────────────────────────────────────────────────────
function BookTripPage() {
  const { user, addToast, addBooking, setPage, selectedVehicle } = useContext(AppContext);
  const [form, setForm] = useState({ vehicleId: selectedVehicle?.id || "", pickup: "", destination: "", tripDate: "", totalKm: "", nights: "0" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [confirmed, setConfirmed] = useState(null);

  const vehicle = VEHICLES.find(v => v.id === form.vehicleId);
  const km = parseInt(form.totalKm) || 0;
  const nights = parseInt(form.nights) || 0;
  const fare = vehicle ? calcFare(vehicle, km, nights) : 0;
  const fareBreakdown = vehicle ? [
    ["Base Fare", formatCurrency(vehicle.perKm * km)],
    ["Service Charge", formatCurrency(vehicle.serviceCharge)],
    ["Driver Food", formatCurrency(vehicle.driverFood)],
    ["Toll Charges", formatCurrency(vehicle.tollCharge)],
    nights > 0 ? ["Night Charges", formatCurrency(nights * vehicle.nightCharge)] : null,
  ].filter(Boolean) : [];

  const handleSubmit = async () => {
    const errs = {};
    if (!form.vehicleId) errs.vehicleId = "Select a vehicle";
    if (!form.pickup.trim()) errs.pickup = "Pickup location required";
    if (!form.destination.trim()) errs.destination = "Destination required";
    if (!form.tripDate) errs.tripDate = "Trip date required";
    if (!km || km < 1) errs.totalKm = "Enter valid distance";
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const booking = { id: "b" + Date.now(), userId: user.id, vehicleId: form.vehicleId, pickup: form.pickup, destination: form.destination, totalKm: km, tripDate: form.tripDate, totalAmount: fare, bookingStatus: "pending", paymentStatus: "pending", createdAt: new Date().toISOString(), nights };
    addBooking(booking);
    setConfirmed(booking);
    addToast("Booking confirmed! 🎉 Confirmation email sent.", "success");
    setLoading(false);
  };

  if (confirmed) {
    return (
      <div style={{ maxWidth: 560, margin: "48px auto", padding: "0 24px" }}>
        <div style={{ background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0", padding: "40px 36px", textAlign: "center" }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
          <h2 style={{ margin: "0 0 8px", color: "#1e293b", fontSize: 22, fontWeight: 800 }}>Booking Confirmed!</h2>
          <p style={{ color: "#64748b", margin: "0 0 24px" }}>Booking ID: <strong>#{confirmed.id}</strong></p>
          <div style={{ background: "#f8faff", borderRadius: 12, padding: "16px 20px", textAlign: "left", marginBottom: 24 }}>
            {[["Vehicle", VEHICLES.find(v => v.id === confirmed.vehicleId)?.name], ["Route", `${confirmed.pickup} → ${confirmed.destination}`], ["Date", formatDate(confirmed.tripDate)], ["Distance", `${confirmed.totalKm} km`], ["Total Amount", formatCurrency(confirmed.totalAmount)]].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid #e2e8f0", fontSize: 14 }}>
                <span style={{ color: "#64748b" }}>{k}</span><span style={{ fontWeight: 700, color: "#1e293b" }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <Btn onClick={() => setPage("my-bookings")} variant="primary">View My Trips</Btn>
            <Btn onClick={() => { setConfirmed(null); setForm({ vehicleId: "", pickup: "", destination: "", tripDate: "", totalKm: "", nights: "0" }); }} variant="secondary">Book Another</Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Book a Trip</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Select your vehicle and fill in trip details</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24 }}>
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "28px 28px" }}>
          <Select label="Select Vehicle" value={form.vehicleId} error={errors.vehicleId} onChange={e => setForm(f => ({ ...f, vehicleId: e.target.value }))}>
            <option value="">-- Choose a vehicle --</option>
            {VEHICLES.map(v => <option key={v.id} value={v.id}>{v.image} {v.name} — {formatCurrency(v.perKm)}/km · {v.seats} seats</option>)}
          </Select>

          {vehicle && (
            <div style={{ background: vehicle.color, borderRadius: 10, padding: "14px 16px", marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 32 }}>{vehicle.image}</span>
              <div>
                <div style={{ fontWeight: 700, color: "#1e293b" }}>{vehicle.name} · {vehicle.seats} seats</div>
                <div style={{ fontSize: 13, color: "#64748b" }}>{formatCurrency(vehicle.perKm)}/km · {vehicle.ac ? "AC ❄️" : "Non-AC"}</div>
              </div>
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Pickup Location" placeholder="e.g. Hyderabad" value={form.pickup} error={errors.pickup} onChange={e => setForm(f => ({ ...f, pickup: e.target.value }))} />
            <Input label="Destination" placeholder="e.g. Vijayawada" value={form.destination} error={errors.destination} onChange={e => setForm(f => ({ ...f, destination: e.target.value }))} />
            <Input label="Trip Date" type="date" value={form.tripDate} error={errors.tripDate} min={new Date().toISOString().split("T")[0]} onChange={e => setForm(f => ({ ...f, tripDate: e.target.value }))} />
            <Input label="Distance (km)" type="number" placeholder="e.g. 240" value={form.totalKm} error={errors.totalKm} onChange={e => setForm(f => ({ ...f, totalKm: e.target.value }))} />
            <Select label="Overnight Stays" value={form.nights} onChange={e => setForm(f => ({ ...f, nights: e.target.value }))}>
              {[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} night{n !== 1 ? "s" : ""}</option>)}
            </Select>
          </div>

          <Btn onClick={handleSubmit} loading={loading} size="lg" style={{ width: "100%", marginTop: 8 }}>Confirm Booking</Btn>
        </div>

        <div>
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px", position: "sticky", top: 80 }}>
            <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Fare Estimate</h3>
            {!vehicle || !km ? (
              <p style={{ color: "#94a3b8", fontSize: 14 }}>Select vehicle and enter distance to see estimate</p>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
                  {fareBreakdown.map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                      <span style={{ color: "#64748b" }}>{k}</span>
                      <span style={{ fontWeight: 600, color: "#1e293b" }}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{ borderTop: "2px solid #e2e8f0", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 700, color: "#1e293b", fontSize: 15 }}>Total Fare</span>
                  <span style={{ fontWeight: 800, color: "#1d4ed8", fontSize: 20 }}>{formatCurrency(fare)}</span>
                </div>
                <div style={{ background: "#f0fdf4", borderRadius: 8, padding: "10px 12px", marginTop: 12 }}>
                  <p style={{ margin: 0, fontSize: 12, color: "#16a34a", fontWeight: 500 }}>✅ Free cancellation 24hrs before trip · 📧 Instant confirmation email</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MY BOOKINGS ──────────────────────────────────────────────────────────────
function MyBookingsPage() {
  const { user, bookings, cancelBooking, addToast } = useContext(AppContext);
  const [filter, setFilter] = useState("all");
  const userBookings = bookings.filter(b => b.userId === user.id);
  const filtered = filter === "all" ? userBookings : userBookings.filter(b => b.bookingStatus === filter);

  const handleCancel = async (id) => {
    cancelBooking(id);
    addToast("Booking cancelled successfully", "success");
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>My Trips</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Your booking history & upcoming trips</p>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {["all", "confirmed", "pending", "cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 16px", borderRadius: 20, border: `1.5px solid ${filter === s ? "#1d4ed8" : "#e2e8f0"}`, background: filter === s ? "#eff6ff" : "#fff", color: filter === s ? "#1d4ed8" : "#64748b", cursor: "pointer", fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>{s === "all" ? "All Trips" : s}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "#f8faff", borderRadius: 14, border: "1px dashed #cbd5e1" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <p style={{ color: "#64748b", fontWeight: 500 }}>No {filter !== "all" ? filter : ""} trips found</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...filtered].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map(b => <BookingCard key={b.id} booking={b} onCancel={handleCancel} />)}
        </div>
      )}
    </div>
  );
}

// ─── PROFILE PAGE ─────────────────────────────────────────────────────────────
function ProfilePage() {
  const { user, addToast } = useContext(AppContext);
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || "" });
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await new Promise(r => setTimeout(r, 600));
    setSaved(true);
    addToast("Profile updated successfully!", "success");
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "32px 24px" }}>
      <h1 style={{ margin: "0 0 24px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>My Profile</h1>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "28px 28px", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28, paddingBottom: 24, borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 28 }}>
            {user.name[0].toUpperCase()}
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#1e293b" }}>{user.name}</h2>
            <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 14 }}>{user.email} · {user.role}</p>
            <span style={{ background: "#f0fdf4", color: "#16a34a", fontSize: 12, fontWeight: 600, padding: "2px 10px", borderRadius: 20 }}>✓ Verified</span>
          </div>
        </div>
        <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <Input label="Email Address" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        <Input label="Phone Number" type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        <Btn onClick={handleSave} variant={saved ? "success" : "primary"}>{saved ? "✓ Saved!" : "Save Changes"}</Btn>
      </div>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px 28px" }}>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Security</h3>
        <Input label="New Password" type="password" placeholder="Leave blank to keep current" />
        <Input label="Confirm New Password" type="password" placeholder="Repeat new password" />
        <Btn variant="secondary" onClick={() => addToast("Password updated!", "success")}>Update Password</Btn>
      </div>
    </div>
  );
}

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────
function AdminDashboard() {
  const { bookings, users } = useContext(AppContext);
  const totalRevenue = bookings.filter(b => b.paymentStatus === "paid").reduce((s, b) => s + b.totalAmount, 0);
  const stats = [
    { label: "Total Revenue", value: formatCurrency(totalRevenue), icon: "💰", color: "#f0fdf4", accent: "#16a34a" },
    { label: "Total Bookings", value: bookings.length, icon: "📋", color: "#eff6ff", accent: "#1d4ed8" },
    { label: "Active Trips", value: bookings.filter(b => b.bookingStatus === "confirmed").length, icon: "🚗", color: "#fefce8", accent: "#d97706" },
    { label: "Registered Users", value: users.length, icon: "👥", color: "#fdf4ff", accent: "#9333ea" },
    { label: "Fleet Size", value: VEHICLES.length, icon: "🚙", color: "#fff7ed", accent: "#ea580c" },
    { label: "Cancelled", value: bookings.filter(b => b.bookingStatus === "cancelled").length, icon: "❌", color: "#fef2f2", accent: "#dc2626" },
  ];

  const monthlyData = [
    { month: "Jan", bookings: 12, revenue: 48000 }, { month: "Feb", bookings: 18, revenue: 72000 },
    { month: "Mar", bookings: 22, revenue: 88000 }, { month: "Apr", bookings: 30, revenue: 120000 },
    { month: "May", bookings: 28, revenue: 112000 }, { month: "Jun", bookings: 35, revenue: 140000 },
  ];

  const maxRevenue = Math.max(...monthlyData.map(d => d.revenue));

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Admin Dashboard</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Overview of RideEase operations</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div key={i} style={{ background: s.color, borderRadius: 14, padding: "20px 20px", border: `1px solid rgba(0,0,0,0.06)` }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.accent }}>{s.value}</div>
            <div style={{ fontSize: 12, color: "#64748b", fontWeight: 500, marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24, marginBottom: 28 }}>
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px 24px" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Monthly Revenue</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 160 }}>
            {monthlyData.map(d => (
              <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>{formatCurrency(d.revenue / 1000)}k</div>
                <div style={{ width: "100%", background: "#1d4ed8", borderRadius: "4px 4px 0 0", height: `${(d.revenue / maxRevenue) * 120}px`, transition: "height 0.3s" }} />
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{d.month}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Popular Vehicles</h3>
          {VEHICLES.slice(0, 4).map((v, i) => (
            <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < 3 ? "1px solid #f1f5f9" : "none" }}>
              <span style={{ fontSize: 20 }}>{v.image}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>{v.name}</div>
                <div style={{ width: `${(4 - i) * 25}%`, height: 4, background: "#1d4ed8", borderRadius: 2, marginTop: 4, opacity: 0.3 + i * 0.1 }} />
              </div>
              <span style={{ fontSize: 12, color: "#64748b" }}>{5 - i} trips</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 700, color: "#1e293b" }}>Recent Bookings</h2>
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ background: "#f8faff", borderBottom: "1px solid #e2e8f0" }}>
                {["Booking ID", "Customer", "Vehicle", "Route", "Date", "Amount", "Status"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b, i) => {
                const u = MOCK_USERS.find(u => u.id === b.userId);
                const v = VEHICLES.find(v => v.id === b.vehicleId);
                return (
                  <tr key={b.id} style={{ borderBottom: i < bookings.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                    <td style={{ padding: "12px 16px", fontWeight: 600, color: "#1d4ed8" }}>#{b.id.slice(0, 8)}</td>
                    <td style={{ padding: "12px 16px", color: "#374151" }}>{u?.name || "Unknown"}</td>
                    <td style={{ padding: "12px 16px", color: "#374151" }}>{v?.name}</td>
                    <td style={{ padding: "12px 16px", color: "#64748b", fontSize: 13 }}>{b.pickup} → {b.destination}</td>
                    <td style={{ padding: "12px 16px", color: "#374151" }}>{formatDate(b.tripDate)}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 700, color: "#1e293b" }}>{formatCurrency(b.totalAmount)}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: statusBg(b.bookingStatus), color: statusColor(b.bookingStatus) }}>{b.bookingStatus}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN VEHICLES ───────────────────────────────────────────────────────────
function AdminVehiclesPage() {
  const { addToast } = useContext(AppContext);
  const [vehicles, setVehicles] = useState(VEHICLES);
  const [showModal, setShowModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [form, setForm] = useState({ name: "", type: "Sedan", seats: 4, ac: true, perKm: 14, driverFood: 300, serviceCharge: 200, tollCharge: 150, nightCharge: 200, description: "" });

  const handleSave = () => {
    if (!form.name.trim()) { addToast("Vehicle name required", "error"); return; }
    if (editVehicle) {
      setVehicles(v => v.map(x => x.id === editVehicle.id ? { ...x, ...form } : x));
      addToast("Vehicle updated!", "success");
    } else {
      setVehicles(v => [...v, { ...form, id: "v" + Date.now(), image: "🚗", color: "#f1f5f9" }]);
      addToast("Vehicle added!", "success");
    }
    setShowModal(false);
    setEditVehicle(null);
    setForm({ name: "", type: "Sedan", seats: 4, ac: true, perKm: 14, driverFood: 300, serviceCharge: 200, tollCharge: 150, nightCharge: 200, description: "" });
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Manage Vehicles</h1>
          <p style={{ color: "#64748b", margin: 0 }}>{vehicles.length} vehicles in fleet</p>
        </div>
        <Btn onClick={() => setShowModal(true)}>+ Add Vehicle</Btn>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        {vehicles.map(v => (
          <div key={v.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", overflow: "hidden" }}>
            <div style={{ background: v.color || "#f1f5f9", padding: "16px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 32 }}>{v.image}</span>
              <div>
                <div style={{ fontWeight: 700, color: "#1e293b" }}>{v.name}</div>
                <div style={{ fontSize: 13, color: "#64748b" }}>{v.type} · {v.seats} seats · {v.ac ? "AC" : "Non-AC"}</div>
              </div>
            </div>
            <div style={{ padding: "14px 16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 12 }}>
                {[["Per KM", formatCurrency(v.perKm)], ["Service", formatCurrency(v.serviceCharge)], ["Driver Food", formatCurrency(v.driverFood)], ["Night Charge", formatCurrency(v.nightCharge)]].map(([k, val]) => (
                  <div key={k} style={{ background: "#f8faff", padding: "6px 8px", borderRadius: 6 }}>
                    <div style={{ fontSize: 11, color: "#94a3b8" }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{val}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn size="sm" variant="secondary" style={{ flex: 1 }} onClick={() => { setEditVehicle(v); setForm({ ...v }); setShowModal(true); }}>Edit</Btn>
                <Btn size="sm" variant="danger" style={{ flex: 1 }} onClick={() => { setVehicles(vs => vs.filter(x => x.id !== v.id)); addToast("Vehicle removed", "success"); }}>Remove</Btn>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <Modal title={editVehicle ? "Edit Vehicle" : "Add New Vehicle"} onClose={() => { setShowModal(false); setEditVehicle(null); }} width={560}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Input label="Vehicle Name" placeholder="e.g. Swift Dzire" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <Select label="Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {["Sedan", "SUV", "MPV", "Van", "Hatchback"].map(t => <option key={t}>{t}</option>)}
            </Select>
            <Input label="Seats" type="number" value={form.seats} onChange={e => setForm(f => ({ ...f, seats: parseInt(e.target.value) }))} />
            <Select label="AC" value={form.ac.toString()} onChange={e => setForm(f => ({ ...f, ac: e.target.value === "true" }))}>
              <option value="true">Yes</option><option value="false">No</option>
            </Select>
            <Input label="Per KM (₹)" type="number" value={form.perKm} onChange={e => setForm(f => ({ ...f, perKm: parseFloat(e.target.value) }))} />
            <Input label="Service Charge (₹)" type="number" value={form.serviceCharge} onChange={e => setForm(f => ({ ...f, serviceCharge: parseInt(e.target.value) }))} />
            <Input label="Driver Food (₹)" type="number" value={form.driverFood} onChange={e => setForm(f => ({ ...f, driverFood: parseInt(e.target.value) }))} />
            <Input label="Night Charge (₹)" type="number" value={form.nightCharge} onChange={e => setForm(f => ({ ...f, nightCharge: parseInt(e.target.value) }))} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8, justifyContent: "flex-end" }}>
            <Btn variant="secondary" onClick={() => setShowModal(false)}>Cancel</Btn>
            <Btn onClick={handleSave}>{editVehicle ? "Save Changes" : "Add Vehicle"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── ADMIN BOOKINGS ───────────────────────────────────────────────────────────
function AdminBookingsPage() {
  const { bookings, addToast, updateBookingStatus } = useContext(AppContext);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = bookings.filter(b => {
    const v = VEHICLES.find(x => x.id === b.vehicleId);
    const matchSearch = !search || b.pickup.toLowerCase().includes(search) || b.destination.toLowerCase().includes(search) || v?.name.toLowerCase().includes(search);
    const matchFilter = filter === "all" || b.bookingStatus === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Manage Bookings</h1>
        <p style={{ color: "#64748b", margin: 0 }}>{bookings.length} total bookings</p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value.toLowerCase())} placeholder="🔍 Search by route, vehicle..." style={{ padding: "8px 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", fontSize: 14, outline: "none", minWidth: 220 }} />
        {["all", "confirmed", "pending", "cancelled"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding: "6px 14px", borderRadius: 20, border: `1.5px solid ${filter === s ? "#1d4ed8" : "#e2e8f0"}`, background: filter === s ? "#eff6ff" : "#fff", color: filter === s ? "#1d4ed8" : "#64748b", cursor: "pointer", fontSize: 13, fontWeight: 600, textTransform: "capitalize" }}>{s}</button>
        ))}
      </div>

      <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ background: "#f8faff", borderBottom: "2px solid #e2e8f0" }}>
              {["ID", "Vehicle", "Route", "Date", "KM", "Amount", "Status", "Payment", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((b, i) => {
              const v = VEHICLES.find(x => x.id === b.vehicleId);
              return (
                <tr key={b.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1d4ed8", fontSize: 13 }}>#{b.id.slice(0, 8)}</td>
                  <td style={{ padding: "12px 14px" }}><span>{v?.image} </span>{v?.name}</td>
                  <td style={{ padding: "12px 14px", color: "#64748b", fontSize: 13 }}>{b.pickup} → {b.destination}</td>
                  <td style={{ padding: "12px 14px", fontSize: 13 }}>{formatDate(b.tripDate)}</td>
                  <td style={{ padding: "12px 14px" }}>{b.totalKm}</td>
                  <td style={{ padding: "12px 14px", fontWeight: 700 }}>{formatCurrency(b.totalAmount)}</td>
                  <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: statusBg(b.bookingStatus), color: statusColor(b.bookingStatus) }}>{b.bookingStatus}</span></td>
                  <td style={{ padding: "12px 14px" }}><span style={{ fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20, background: b.paymentStatus === "paid" ? "#f0fdf4" : "#fff7ed", color: b.paymentStatus === "paid" ? "#16a34a" : "#d97706" }}>{b.paymentStatus}</span></td>
                  <td style={{ padding: "12px 14px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      {b.bookingStatus === "pending" && <>
                        <button onClick={() => { updateBookingStatus(b.id, "confirmed"); addToast("Booking confirmed!", "success"); }} style={{ padding: "4px 10px", background: "#f0fdf4", color: "#16a34a", border: "1px solid #86efac", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✓</button>
                        <button onClick={() => { updateBookingStatus(b.id, "cancelled"); addToast("Booking cancelled", "success"); }} style={{ padding: "4px 10px", background: "#fef2f2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>✕</button>
                      </>}
                      {b.bookingStatus === "confirmed" && <button onClick={() => { updateBookingStatus(b.id, "completed"); addToast("Trip marked complete!", "success"); }} style={{ padding: "4px 10px", background: "#f0f9ff", color: "#0ea5e9", border: "1px solid #7dd3fc", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Complete</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── ADMIN USERS ──────────────────────────────────────────────────────────────
function AdminUsersPage() {
  const { users } = useContext(AppContext);
  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Users</h1>
        <p style={{ color: "#64748b", margin: 0 }}>{users.length} registered users</p>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        {users.map(u => (
          <div key={u.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", padding: "16px 20px", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: u.role === "admin" ? "#7c3aed" : "#1d4ed8", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
              {u.name[0].toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 700, color: "#1e293b" }}>{u.name}</span>
                <span style={{ fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: u.role === "admin" ? "#faf5ff" : "#eff6ff", color: u.role === "admin" ? "#7c3aed" : "#1d4ed8", textTransform: "uppercase" }}>{u.role}</span>
                {u.verified && <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, background: "#f0fdf4", color: "#16a34a" }}>✓ Verified</span>}
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{u.email} · {u.phone || "No phone"}</div>
            </div>
            <div style={{ textAlign: "right", fontSize: 12, color: "#94a3b8" }}>
              Joined {formatDate(u.createdAt)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ADMIN ANALYTICS ─────────────────────────────────────────────────────────
function AdminAnalyticsPage() {
  const { bookings } = useContext(AppContext);
  const vehicleRevenue = VEHICLES.map(v => ({
    ...v,
    bookingCount: bookings.filter(b => b.vehicleId === v.id).length,
    revenue: bookings.filter(b => b.vehicleId === v.id && b.paymentStatus === "paid").reduce((s, b) => s + b.totalAmount, 0)
  })).sort((a, b) => b.revenue - a.revenue);
  const maxRev = Math.max(...vehicleRevenue.map(v => v.revenue), 1);

  const monthlyStats = [
    { month: "Jan", trips: 12, rev: 48000, cancel: 1 }, { month: "Feb", trips: 18, rev: 72000, cancel: 2 },
    { month: "Mar", trips: 22, rev: 88000, cancel: 1 }, { month: "Apr", trips: 30, rev: 120000, cancel: 3 },
    { month: "May", trips: 28, rev: 112000, cancel: 2 }, { month: "Jun", trips: 35, rev: 140000, cancel: 0 },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Analytics</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Business performance insights</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Monthly Trips vs Revenue</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {monthlyStats.map(d => (
              <div key={d.month} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 36, fontSize: 13, color: "#64748b", fontWeight: 600 }}>{d.month}</div>
                <div style={{ flex: 1, height: 20, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(d.rev / 140000) * 100}%`, height: "100%", background: "#1d4ed8", borderRadius: 4 }} />
                </div>
                <div style={{ width: 80, fontSize: 13, fontWeight: 700, color: "#1d4ed8", textAlign: "right" }}>{formatCurrency(d.rev)}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #e2e8f0", padding: "24px" }}>
          <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Revenue by Vehicle</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {vehicleRevenue.map(v => (
              <div key={v.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 18, minWidth: 28 }}>{v.image}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>{v.name}</div>
                  <div style={{ height: 6, background: "#f1f5f9", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ width: `${(v.revenue / maxRev) * 100}%`, height: "100%", background: "#0ea5e9", borderRadius: 3 }} />
                  </div>
                </div>
                <div style={{ textAlign: "right", minWidth: 80 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b" }}>{formatCurrency(v.revenue)}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8" }}>{v.bookingCount} trips</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[
          { label: "Avg Booking Value", value: formatCurrency(Math.round(bookings.reduce((s, b) => s + b.totalAmount, 0) / Math.max(bookings.length, 1))), icon: "📊" },
          { label: "Completion Rate", value: "87%", icon: "✅" },
          { label: "Peak Month", value: "June", icon: "📈" },
        ].map(s => (
          <div key={s.label} style={{ background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0", padding: "20px 24px", textAlign: "center" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");
  const [bookings, setBookings] = useState(MOCK_BOOKINGS);
  const [users, setUsers] = useState(MOCK_USERS);
  const [toasts, setToasts] = useState([]);
  const [otpEmail, setOtpEmail] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const addToast = (message, type = "info") => {
    const id = Date.now();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  };
  const dismissToast = (id) => setToasts(t => t.filter(x => x.id !== id));

  const login = (u) => {
    setUser(u);
    setPage(u.role === "admin" ? "admin-dashboard" : "dashboard");
  };
  const logout = () => { setUser(null); setPage("login"); addToast("Signed out successfully", "info"); };
  const addBooking = (b) => setBookings(bks => [b, ...bks]);
  const cancelBooking = (id) => setBookings(bks => bks.map(b => b.id === id ? { ...b, bookingStatus: "cancelled" } : b));
  const updateBookingStatus = (id, status) => setBookings(bks => bks.map(b => b.id === id ? { ...b, bookingStatus: status } : b));

  const ctx = { user, login, logout, page, setPage, bookings, users, addBooking, cancelBooking, updateBookingStatus, toasts, addToast, otpEmail, setOtpEmail, selectedVehicle, setSelectedVehicle };

  const renderPage = () => {
    if (!user) {
      if (page === "signup") return <SignupPage />;
      if (page === "verify-otp") return <VerifyOtpPage />;
      if (page === "forgot") return <ForgotPage />;
      return <LoginPage />;
    }
    const pages = {
      dashboard: <ClientDashboard />, vehicles: <VehiclesPage />, book: <BookTripPage />, "my-bookings": <MyBookingsPage />, profile: <ProfilePage />,
      "admin-dashboard": <AdminDashboard />, "admin-vehicles": <AdminVehiclesPage />, "admin-bookings": <AdminBookingsPage />, "admin-users": <AdminUsersPage />, "admin-analytics": <AdminAnalyticsPage />,
    };
    return (
      <div style={{ minHeight: "100vh", background: "#f8faff" }}>
        <Nav activePage={page} />
        {pages[page] || <ClientDashboard />}
      </div>
    );
  };

  return (
    <AppContext.Provider value={ctx}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { transform: translateX(60px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        button:hover { opacity: 0.9; }
        input:focus, select:focus { border-color: #1d4ed8 !important; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: #f1f5f9; } ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
      `}</style>
      {renderPage()}
      <Toast toasts={toasts} dismiss={dismissToast} />
    </AppContext.Provider>
  );
}
