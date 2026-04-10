/**
 * ============================================================
 *  FitHub — Gym & Health-Club Membership CRM
 * ============================================================
 *  A single-page React application for managing gym memberships,
 *  class bookings, instructor scheduling, and studio analytics.
 *
 *  ROLES:
 *    • Member  – browse classes, book/unbook, chat, profile, settings
 *    • Studio Admin – CRUD classes, member directory, analytics, chat
 *
 *  CREDENTIALS:
 *    Admin : admin@fithub.com  / admin123
 *    Member: any seeded member email / member123
 *            e.g. emma.johnson@email.com / member123
 *
 *  All data lives in-memory via React Context + useReducer.
 *  Page refresh resets to seeded demo state.
 * ============================================================
 */

import { useState, useEffect, useReducer, createContext, useContext, useCallback, useRef, useMemo } from "react";

/* ──────────────────────────────────────────────
   §1  SEED DATA — classes, instructors, members
   ────────────────────────────────────────────── */

// Helper: get dates for this week (Mon-Sun)
const getWeekDates = () => {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d;
  });
};
const WEEK_DATES = getWeekDates();
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_ABBR = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Class type → color mapping for calendar
const CLASS_COLORS = {
  Yoga: { bg: "rgba(16,185,129,0.15)", border: "#10b981", text: "#059669" },
  Pilates: { bg: "rgba(139,92,246,0.15)", border: "#8b5cf6", text: "#7c3aed" },
  CrossFit: { bg: "rgba(239,68,68,0.15)", border: "#ef4444", text: "#dc2626" },
  Spinning: { bg: "rgba(245,158,11,0.15)", border: "#f59e0b", text: "#d97706" },
  HIIT: { bg: "rgba(236,72,153,0.15)", border: "#ec4899", text: "#db2777" },
  Barre: { bg: "rgba(99,102,241,0.15)", border: "#6366f1", text: "#4f46e5" },
  Boxing: { bg: "rgba(220,38,38,0.15)", border: "#dc2626", text: "#b91c1c" },
  Meditation: { bg: "rgba(20,184,166,0.15)", border: "#14b8a6", text: "#0d9488" },
};

const SEED_INSTRUCTORS = [
  { id: "inst1", name: "Maya Chen", bio: "Certified Vinyasa & Hatha yoga instructor with 12 years of experience. Specializes in breathwork and mindful movement.", specialty: "Yoga", avatar: "MC" },
  { id: "inst2", name: "Jake Morrison", bio: "Former collegiate athlete turned CrossFit L3 coach. Known for scalable programming that pushes every level.", specialty: "CrossFit", avatar: "JM" },
  { id: "inst3", name: "Sofia Reyes", bio: "Pilates master trainer certified through BASI. Focuses on rehabilitation and postural alignment.", specialty: "Pilates", avatar: "SR" },
  { id: "inst4", name: "Ravi Patel", bio: "Indoor cycling specialist and spinning champion. Brings high-energy playlists and interval mastery.", specialty: "Spinning", avatar: "RP" },
  { id: "inst5", name: "Lena Kovac", bio: "HIIT & functional training expert. Creates intense circuits that maximize calorie burn in minimal time.", specialty: "HIIT", avatar: "LK" },
  { id: "inst6", name: "Omar Williams", bio: "Professional boxing coach with 8 years of ring experience. Teaches technique-first cardio boxing.", specialty: "Boxing", avatar: "OW" },
  { id: "inst7", name: "Aria Nakamura", bio: "Barre-certified instructor blending ballet fundamentals with strength training for lean muscle.", specialty: "Barre", avatar: "AN" },
  { id: "inst8", name: "Carlos Mendez", bio: "Mindfulness teacher and meditation guide. Combines breathwork with guided visualization.", specialty: "Meditation", avatar: "CM" },
  { id: "inst9", name: "Tasha Brooks", bio: "Power yoga and advanced flexibility coach. Leads challenging flows for experienced practitioners.", specialty: "Yoga", avatar: "TB" },
  { id: "inst10", name: "Finn O'Reilly", bio: "Endurance spinning and cycling performance coach. Focuses on FTP building and cadence drills.", specialty: "Spinning", avatar: "FO" },
];

const SEED_CLASSES = [
  { id: "cls1", name: "Sunrise Vinyasa", type: "Yoga", instructorId: "inst1", day: 0, time: "07:00", duration: 60, capacity: 20, enrolled: 14, difficulty: "Beginner", description: "Start your morning with flowing sun salutations and gentle stretches. Perfect for all levels.", equipment: "Yoga mat, blocks (optional)" },
  { id: "cls2", name: "Power CrossFit", type: "CrossFit", instructorId: "inst2", day: 0, time: "09:00", duration: 45, capacity: 15, enrolled: 12, difficulty: "Advanced", description: "High-intensity functional movements including Olympic lifts, gymnastics, and metabolic conditioning.", equipment: "Barbell, kettlebells, pull-up bar" },
  { id: "cls3", name: "Core Pilates", type: "Pilates", instructorId: "inst3", day: 1, time: "10:00", duration: 45, capacity: 18, enrolled: 16, difficulty: "Intermediate", description: "Strengthen your core and improve flexibility with controlled Pilates mat work.", equipment: "Pilates mat, resistance band" },
  { id: "cls4", name: "Spin Surge", type: "Spinning", instructorId: "inst4", day: 1, time: "17:30", duration: 45, capacity: 25, enrolled: 20, difficulty: "Intermediate", description: "An exhilarating indoor cycling session with interval sprints and hill climbs.", equipment: "Spin bike (provided), towel, water" },
  { id: "cls5", name: "HIIT Blast", type: "HIIT", instructorId: "inst5", day: 2, time: "06:30", duration: 30, capacity: 20, enrolled: 18, difficulty: "Advanced", description: "30 minutes of maximum effort intervals. Torch calories and build explosive power.", equipment: "Dumbbells, jump rope, mat" },
  { id: "cls6", name: "Boxing Fundamentals", type: "Boxing", instructorId: "inst6", day: 3, time: "18:00", duration: 60, capacity: 16, enrolled: 10, difficulty: "Beginner", description: "Learn proper stance, jab-cross combinations, and footwork in a supportive environment.", equipment: "Boxing gloves, hand wraps (available)" },
  { id: "cls7", name: "Barre Sculpt", type: "Barre", instructorId: "inst7", day: 4, time: "08:00", duration: 45, capacity: 18, enrolled: 15, difficulty: "Intermediate", description: "Ballet-inspired moves that sculpt and tone using small isometric movements.", equipment: "Light weights (2-3 lb), barre (provided)" },
  { id: "cls8", name: "Evening Meditation", type: "Meditation", instructorId: "inst8", day: 4, time: "19:00", duration: 30, capacity: 30, enrolled: 8, difficulty: "Beginner", description: "Wind down with guided meditation, deep breathing exercises, and body scan relaxation.", equipment: "Meditation cushion (optional)" },
];

const MEMBER_NAMES = [
  "Emma Johnson", "Liam Smith", "Olivia Brown", "Noah Davis", "Ava Wilson",
  "Ethan Taylor", "Sophia Martinez", "Mason Anderson", "Isabella Thomas",
  "Lucas Jackson", "Mia White", "Aiden Harris", "Charlotte Clark",
  "Elijah Lewis", "Amelia Robinson", "James Walker", "Harper Hall",
  "Benjamin Allen", "Evelyn Young", "Alexander King",
];

const SEED_MEMBERS = MEMBER_NAMES.map((name, i) => ({
  id: `mem${i + 1}`,
  name,
  email: name.toLowerCase().replace(" ", ".") + "@email.com",
  tier: i % 3 === 0 ? "Basic" : "Premium",
  joinDate: new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1).toISOString().split("T")[0],
  bookings: i < 6 ? [SEED_CLASSES[i % 8].id] : [],
  avatar: name.split(" ").map(n => n[0]).join(""),
  phone: `(555) ${String(100 + i).padStart(3, "0")}-${String(1000 + i * 37).slice(-4)}`,
  password: "member123",
}));

// Seed chat messages
const SEED_MESSAGES = [
  { id: "msg1", from: "mem1", to: "admin", text: "Hi! Can I switch from Basic to Premium?", timestamp: Date.now() - 3600000, read: false },
  { id: "msg2", from: "admin", to: "mem1", text: "Of course! I can help you with that upgrade.", timestamp: Date.now() - 3500000, read: true },
  { id: "msg3", from: "mem3", to: "inst1", text: "Maya, do I need to bring my own mat tomorrow?", timestamp: Date.now() - 7200000, read: false },
  { id: "msg4", from: "mem5", to: "admin", text: "What time does the studio open on weekends?", timestamp: Date.now() - 86400000, read: false },
];

// Partnership / coupon data
const PARTNERSHIPS = [
  { id: "p1", name: "GreenLeaf Café", type: "Coffee Shop", discount: "15% off all smoothies", code: "FITHUB15", logo: "🍵" },
  { id: "p2", name: "ProGear Athletics", type: "Retailer", discount: "20% off workout apparel", code: "FITHUBGEAR", logo: "👟" },
  { id: "p3", name: "Whole Bowl Kitchen", type: "Restaurant", discount: "10% off meal prep orders", code: "FITMEALS", logo: "🥗" },
  { id: "p4", name: "ZenSpa Wellness", type: "Wellness", discount: "25% off first massage", code: "FITHUBZEN", logo: "💆" },
  { id: "p5", name: "NutriBlend Supplements", type: "Retailer", discount: "Free shaker with $30+ order", code: "FITSHAKE", logo: "💊" },
  { id: "p6", name: "Bean & Brew", type: "Coffee Shop", discount: "Free coffee with class check-in", code: "FITBREW", logo: "☕" },
];

const COUPONS = [
  { id: "c1", code: "WELCOME10", discount: "10% off first month", valid: true, expires: "2026-06-30" },
  { id: "c2", code: "SUMMER25", discount: "$25 off Premium upgrade", valid: true, expires: "2026-08-31" },
  { id: "c3", code: "REFER20", discount: "20% off for referrals", valid: true, expires: "2026-12-31" },
  { id: "c4", code: "EXPIRED01", discount: "Free class pass", valid: false, expires: "2025-01-01" },
];


/* ──────────────────────────────────────────────
   §2  GLOBAL STATE — Context + Reducer
   ────────────────────────────────────────────── */

const AppContext = createContext();

const initialState = {
  user: null,           // logged-in user object or null
  role: null,           // "member" | "admin"
  classes: SEED_CLASSES,
  instructors: SEED_INSTRUCTORS,
  members: SEED_MEMBERS,
  messages: SEED_MESSAGES,
  partnerships: PARTNERSHIPS,
  coupons: COUPONS,
  nextId: 100,
};

function reducer(state, action) {
  switch (action.type) {

    /* ---- Auth ---- */
    case "LOGIN":
      return { ...state, user: action.user, role: action.role };
    case "LOGOUT":
      return { ...state, user: null, role: null };
    case "SWITCH_ROLE":
      return { ...state, role: action.role };

    /* ---- Class CRUD ---- */
    case "ADD_CLASS":
      return { ...state, classes: [...state.classes, { ...action.cls, id: `cls${state.nextId}`, enrolled: 0 }], nextId: state.nextId + 1 };
    case "EDIT_CLASS":
      return { ...state, classes: state.classes.map(c => c.id === action.cls.id ? { ...c, ...action.cls } : c) };
    case "DELETE_CLASS":
      return {
        ...state,
        classes: state.classes.filter(c => c.id !== action.id),
        members: state.members.map(m => ({ ...m, bookings: m.bookings.filter(b => b !== action.id) })),
      };

    /* ---- Booking ---- */
    case "BOOK_CLASS": {
      const cls = state.classes.find(c => c.id === action.classId);
      if (!cls || cls.enrolled >= cls.capacity) return state;
      return {
        ...state,
        classes: state.classes.map(c => c.id === action.classId ? { ...c, enrolled: c.enrolled + 1 } : c),
        members: state.members.map(m => m.id === action.memberId ? { ...m, bookings: [...m.bookings, action.classId] } : m),
        user: state.user?.id === action.memberId ? { ...state.user, bookings: [...state.user.bookings, action.classId] } : state.user,
      };
    }
    case "UNBOOK_CLASS":
      return {
        ...state,
        classes: state.classes.map(c => c.id === action.classId ? { ...c, enrolled: Math.max(0, c.enrolled - 1) } : c),
        members: state.members.map(m => m.id === action.memberId ? { ...m, bookings: m.bookings.filter(b => b !== action.classId) } : m),
        user: state.user?.id === action.memberId ? { ...state.user, bookings: state.user.bookings.filter(b => b !== action.classId) } : state.user,
      };

    /* ---- Member management ---- */
    case "ADD_MEMBER":
      return {
        ...state,
        members: [...state.members, { ...action.member, id: `mem${state.nextId}`, bookings: [], joinDate: new Date().toISOString().split("T")[0], password: "member123" }],
        nextId: state.nextId + 1,
      };
    case "UPDATE_MEMBER":
      return {
        ...state,
        members: state.members.map(m => m.id === action.member.id ? { ...m, ...action.member } : m),
        user: state.user?.id === action.member.id ? { ...state.user, ...action.member } : state.user,
      };
    case "CANCEL_MEMBERSHIP":
      return {
        ...state,
        members: state.members.filter(m => m.id !== action.memberId),
        user: state.user?.id === action.memberId ? null : state.user,
        role: state.user?.id === action.memberId ? null : state.role,
      };

    /* ---- Chat ---- */
    case "SEND_MESSAGE":
      return {
        ...state,
        messages: [...state.messages, { id: `msg${state.nextId}`, ...action.message, timestamp: Date.now(), read: false }],
        nextId: state.nextId + 1,
      };
    case "MARK_READ":
      return {
        ...state,
        messages: state.messages.map(m => m.id === action.id ? { ...m, read: true } : m),
      };

    /* ---- Coupons ---- */
    case "REDEEM_COUPON":
      return {
        ...state,
        coupons: state.coupons.map(c => c.id === action.id ? { ...c, valid: false, redeemedBy: action.memberId } : c),
      };

    default:
      return state;
  }
}


/* ──────────────────────────────────────────────
   §3  UTILITY COMPONENTS
   ────────────────────────────────────────────── */

// Animated page wrapper
const PageWrap = ({ children, className = "" }) => (
  <div className={`animate-fadeIn ${className}`}>{children}</div>
);

// Avatar circle
const Avatar = ({ initials, size = "md", color }) => {
  const sizes = { sm: "w-8 h-8 text-xs", md: "w-10 h-10 text-sm", lg: "w-14 h-14 text-lg", xl: "w-20 h-20 text-2xl" };
  return (
    <div className={`${sizes[size]} rounded-full flex items-center justify-center font-bold text-white shrink-0`}
      style={{ background: color || "linear-gradient(135deg, #14b8a6, #8b5cf6)" }}>
      {initials}
    </div>
  );
};

// Badge
const Badge = ({ children, variant = "default" }) => {
  const styles = {
    default: "bg-gray-100 text-gray-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-red-100 text-red-700",
    premium: "bg-gradient-to-r from-teal-500 to-purple-500 text-white",
    info: "bg-sky-100 text-sky-700",
  };
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[variant]}`}>{children}</span>;
};

// Button
const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, className = "", type = "button" }) => {
  const base = "rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 inline-flex items-center justify-center gap-2 select-none";
  const variants = {
    primary: "bg-gradient-to-r from-teal-500 to-purple-600 text-white hover:from-teal-600 hover:to-purple-700 focus:ring-purple-400 shadow-md hover:shadow-lg",
    secondary: "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 focus:ring-gray-300",
    danger: "bg-red-500 text-white hover:bg-red-600 focus:ring-red-400",
    ghost: "text-gray-600 hover:bg-gray-100 focus:ring-gray-300",
    success: "bg-emerald-500 text-white hover:bg-emerald-600 focus:ring-emerald-400",
  };
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-6 py-3 text-base" };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"} ${className}`}>
      {children}
    </button>
  );
};

// Input field
const Input = ({ label, ...props }) => (
  <label className="block">
    {label && <span className="block text-sm font-medium text-gray-600 mb-1">{label}</span>}
    <input {...props} className={`w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition ${props.className || ""}`} />
  </label>
);

// Select
const Select = ({ label, options, ...props }) => (
  <label className="block">
    {label && <span className="block text-sm font-medium text-gray-600 mb-1">{label}</span>}
    <select {...props} className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition">
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </label>
);

// Modal
const Modal = ({ open, onClose, title, children, wide }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className={`relative bg-white rounded-2xl shadow-2xl ${wide ? "max-w-2xl" : "max-w-lg"} w-full max-h-[90vh] overflow-y-auto animate-scaleIn`}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100 text-gray-400 transition">✕</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

// Toast notification
const Toast = ({ message, type = "success", onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  const colors = { success: "bg-emerald-500", error: "bg-red-500", warning: "bg-amber-500", info: "bg-sky-500" };
  return (
    <div className={`fixed bottom-6 right-6 z-[100] ${colors[type]} text-white px-5 py-3 rounded-xl shadow-lg animate-slideUp flex items-center gap-3`}>
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="text-white/80 hover:text-white">✕</button>
    </div>
  );
};

// Empty state placeholder SVG
const EmptyState = ({ title, subtitle }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="mb-4 opacity-40">
      <circle cx="60" cy="60" r="50" stroke="#a78bfa" strokeWidth="2" strokeDasharray="8 4" />
      <path d="M40 65 Q60 40 80 65" stroke="#14b8a6" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="45" cy="50" r="3" fill="#8b5cf6" />
      <circle cx="75" cy="50" r="3" fill="#8b5cf6" />
    </svg>
    <p className="text-gray-500 font-semibold">{title}</p>
    {subtitle && <p className="text-gray-400 text-sm mt-1">{subtitle}</p>}
  </div>
);

// Tab bar component
const TabBar = ({ tabs, active, onChange }) => (
  <div className="flex gap-1 p-1 bg-gray-100 rounded-xl overflow-x-auto">
    {tabs.map(t => (
      <button key={t.id} onClick={() => onChange(t.id)}
        className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-200 ${active === t.id ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
        {t.icon && <span className="mr-1.5">{t.icon}</span>}{t.label}
      </button>
    ))}
  </div>
);


/* ──────────────────────────────────────────────
   §4  LOGIN PAGE
   ────────────────────────────────────────────── */

const LoginPage = () => {
  const { dispatch, state } = useContext(AppContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpData, setSignUpData] = useState({ name: "", email: "", tier: "Basic" });

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    // Admin login
    if (email === "admin@fithub.com" && password === "admin123") {
      dispatch({ type: "LOGIN", user: { id: "admin", name: "Studio Admin", email: "admin@fithub.com", avatar: "SA" }, role: "admin" });
      return;
    }
    // Member login
    const member = state.members.find(m => m.email === email);
    if (member && password === "member123") {
      dispatch({ type: "LOGIN", user: member, role: "member" });
      return;
    }
    setError("Invalid email or password. Try admin@fithub.com / admin123 or any member email / member123");
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    if (!signUpData.name || !signUpData.email) { setError("Please fill all fields"); return; }
    if (state.members.find(m => m.email === signUpData.email)) { setError("Email already exists"); return; }
    const newMember = {
      ...signUpData,
      avatar: signUpData.name.split(" ").map(n => n[0]).join("").toUpperCase(),
      phone: "",
      password: "member123",
    };
    dispatch({ type: "ADD_MEMBER", member: newMember });
    const created = { ...newMember, id: `mem${state.nextId}`, bookings: [], joinDate: new Date().toISOString().split("T")[0] };
    dispatch({ type: "LOGIN", user: created, role: "member" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #134e4a 100%)" }}>
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, #14b8a6, #8b5cf6)" }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
                <path d="M6.5 6.5a3.5 3.5 0 1 1 7 0v11a3.5 3.5 0 1 1-7 0z" /><path d="M17 3v4M17 17v4M14 5h6M14 19h6" />
              </svg>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight">FitHub</h1>
          </div>
          <p className="text-gray-400 text-sm">Gym & Health Club Management</p>
        </div>

        {/* Login Card */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/10 p-8">
          {!isSignUp ? (
            <form onSubmit={handleLogin}>
              <h2 className="text-xl font-bold text-white mb-6">Sign In</h2>
              {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-sm">{error}</div>}
              <div className="space-y-4">
                <label className="block">
                  <span className="text-gray-300 text-sm font-medium">Email</span>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@fithub.com"
                    className="mt-1 w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition" />
                </label>
                <label className="block">
                  <span className="text-gray-300 text-sm font-medium">Password</span>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                    className="mt-1 w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition" />
                </label>
              </div>
              <button type="submit" className="w-full mt-6 py-3 rounded-xl font-bold text-white transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
                style={{ background: "linear-gradient(135deg, #14b8a6, #8b5cf6)" }}>
                Sign In
              </button>
              <p className="mt-4 text-center text-gray-400 text-sm">
                Don't have an account?{" "}
                <button type="button" onClick={() => { setIsSignUp(true); setError(""); }} className="text-teal-400 font-semibold hover:underline">Sign Up</button>
              </p>
              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-gray-500 text-xs text-center mb-2">Demo Credentials</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-white/5 rounded-lg p-2 text-center">
                    <p className="text-gray-400">Admin</p>
                    <p className="text-teal-300 font-mono">admin@fithub.com</p>
                    <p className="text-gray-500">admin123</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-2 text-center">
                    <p className="text-gray-400">Member</p>
                    <p className="text-teal-300 font-mono text-[10px]">emma.johnson@email.com</p>
                    <p className="text-gray-500">member123</p>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSignUp}>
              <h2 className="text-xl font-bold text-white mb-6">Create Account</h2>
              {error && <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-sm">{error}</div>}
              <div className="space-y-4">
                <label className="block">
                  <span className="text-gray-300 text-sm font-medium">Full Name</span>
                  <input value={signUpData.name} onChange={e => setSignUpData(p => ({ ...p, name: e.target.value }))} placeholder="Jane Doe"
                    className="mt-1 w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition" />
                </label>
                <label className="block">
                  <span className="text-gray-300 text-sm font-medium">Email</span>
                  <input type="email" value={signUpData.email} onChange={e => setSignUpData(p => ({ ...p, email: e.target.value }))} placeholder="jane@email.com"
                    className="mt-1 w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-400 transition" />
                </label>
                <label className="block">
                  <span className="text-gray-300 text-sm font-medium">Membership Tier</span>
                  <select value={signUpData.tier} onChange={e => setSignUpData(p => ({ ...p, tier: e.target.value }))}
                    className="mt-1 w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-teal-400 transition">
                    <option value="Basic" className="text-gray-800">Basic — 4 classes/month ($29)</option>
                    <option value="Premium" className="text-gray-800">Premium — Unlimited ($59)</option>
                  </select>
                </label>
              </div>
              <button type="submit" className="w-full mt-6 py-3 rounded-xl font-bold text-white transition-all"
                style={{ background: "linear-gradient(135deg, #14b8a6, #8b5cf6)" }}>
                Create Account
              </button>
              <p className="mt-4 text-center text-gray-400 text-sm">
                Already have an account?{" "}
                <button type="button" onClick={() => { setIsSignUp(false); setError(""); }} className="text-teal-400 font-semibold hover:underline">Sign In</button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};


/* ──────────────────────────────────────────────
   §5  HEADER / NAV BAR
   ────────────────────────────────────────────── */

const Header = ({ currentTab, setTab, tabs }) => {
  const { state, dispatch } = useContext(AppContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const unreadCount = state.messages.filter(m => m.to === (state.role === "admin" ? "admin" : state.user?.id) && !m.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #14b8a6, #8b5cf6)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <path d="M6.5 6.5a3.5 3.5 0 1 1 7 0v11a3.5 3.5 0 1 1-7 0z" /><path d="M17 3v4M17 17v4M14 5h6M14 19h6" />
            </svg>
          </div>
          <span className="text-lg font-black tracking-tight text-gray-800 hidden sm:block">FitHub</span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all relative ${currentTab === t.id ? "text-teal-600 bg-teal-50" : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"}`}>
              {t.icon && <span className="mr-1">{t.icon}</span>}{t.label}
              {t.id === "chat" && unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">{unreadCount}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Role switcher */}
          <div className="hidden sm:flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => dispatch({ type: "SWITCH_ROLE", role: "member" })}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${state.role === "member" ? "bg-white text-teal-600 shadow-sm" : "text-gray-500"}`}>
              Member
            </button>
            <button onClick={() => dispatch({ type: "SWITCH_ROLE", role: "admin" })}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${state.role === "admin" ? "bg-white text-purple-600 shadow-sm" : "text-gray-500"}`}>
              Admin
            </button>
          </div>
          <Avatar initials={state.user?.avatar || "?"} size="sm" />
          <button onClick={() => dispatch({ type: "LOGOUT" })} className="text-gray-400 hover:text-gray-600 text-sm font-medium">Logout</button>

          {/* Mobile menu toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" className="text-gray-600">
              {menuOpen ? <path d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" />
                : <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 p-3 animate-fadeIn">
          <div className="flex flex-wrap gap-2 mb-3">
            {tabs.map(t => (
              <button key={t.id} onClick={() => { setTab(t.id); setMenuOpen(false); }}
                className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${currentTab === t.id ? "text-teal-600 bg-teal-50" : "text-gray-500 hover:bg-gray-50"}`}>
                {t.icon} {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
            <button onClick={() => { dispatch({ type: "SWITCH_ROLE", role: "member" }); setMenuOpen(false); }}
              className={`flex-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${state.role === "member" ? "bg-white text-teal-600 shadow-sm" : "text-gray-500"}`}>
              Member
            </button>
            <button onClick={() => { dispatch({ type: "SWITCH_ROLE", role: "admin" }); setMenuOpen(false); }}
              className={`flex-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition ${state.role === "admin" ? "bg-white text-purple-600 shadow-sm" : "text-gray-500"}`}>
              Admin
            </button>
          </div>
        </div>
      )}
    </header>
  );
};


/* ──────────────────────────────────────────────
   §6  MEMBER VIEWS
   ────────────────────────────────────────────── */

/* --- 6a. Class Calendar (weekly timetable) --- */
const ClassCalendar = ({ onSelectClass }) => {
  const { state } = useContext(AppContext);
  const hours = Array.from({ length: 16 }, (_, i) => i + 6); // 6AM–9PM

  const getClassesForSlot = (dayIndex, hour) =>
    state.classes.filter(c => c.day === dayIndex && parseInt(c.time.split(":")[0]) === hour);

  return (
    <PageWrap>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Class Calendar</h2>
        <p className="text-gray-500 text-sm mt-1">Browse and book this week's classes</p>
      </div>

      {/* Desktop: CSS Grid calendar */}
      <div className="hidden lg:block overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="grid grid-cols-8 min-w-[900px]">
          {/* Header row */}
          <div className="p-3 bg-gray-50 border-b border-r border-gray-100 text-xs font-semibold text-gray-400 uppercase">Time</div>
          {DAYS.map((d, i) => (
            <div key={d} className="p-3 bg-gray-50 border-b border-r border-gray-100 text-center">
              <div className="text-xs font-semibold text-gray-400 uppercase">{DAY_ABBR[i]}</div>
              <div className="text-sm font-bold text-gray-700">{WEEK_DATES[i].getDate()}</div>
            </div>
          ))}

          {/* Time rows */}
          {hours.map(h => (
            <>
              <div key={`h-${h}`} className="px-3 py-2 border-r border-b border-gray-50 text-xs text-gray-400 font-medium">
                {h > 12 ? `${h - 12}PM` : h === 12 ? "12PM" : `${h}AM`}
              </div>
              {DAYS.map((_, di) => {
                const classes = getClassesForSlot(di, h);
                return (
                  <div key={`${h}-${di}`} className="border-r border-b border-gray-50 p-1 min-h-[3.5rem]">
                    {classes.map(cls => {
                      const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
                      const spotsLeft = cls.capacity - cls.enrolled;
                      return (
                        <button key={cls.id} onClick={() => onSelectClass(cls)}
                          className="w-full text-left p-2 rounded-lg mb-1 transition-all hover:scale-[1.02] hover:shadow-md cursor-pointer"
                          style={{ background: color.bg, borderLeft: `3px solid ${color.border}` }}>
                          <div className="text-xs font-bold" style={{ color: color.text }}>{cls.name}</div>
                          <div className="text-[10px] text-gray-500 mt-0.5">{cls.time} · {cls.duration}m</div>
                          <div className="text-[10px] mt-0.5" style={{ color: spotsLeft <= 3 ? "#dc2626" : "#6b7280" }}>
                            {spotsLeft} spots left
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </>
          ))}
        </div>
      </div>

      {/* Mobile: card layout */}
      <div className="lg:hidden space-y-4">
        {DAYS.map((day, di) => {
          const dayClasses = state.classes.filter(c => c.day === di).sort((a, b) => a.time.localeCompare(b.time));
          if (dayClasses.length === 0) return null;
          return (
            <div key={day}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-bold text-gray-700">{day}</span>
                <span className="text-xs text-gray-400">{WEEK_DATES[di].toLocaleDateString()}</span>
              </div>
              <div className="space-y-2">
                {dayClasses.map(cls => {
                  const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
                  const spotsLeft = cls.capacity - cls.enrolled;
                  const inst = state.instructors.find(i => i.id === cls.instructorId);
                  return (
                    <button key={cls.id} onClick={() => onSelectClass(cls)}
                      className="w-full text-left p-4 rounded-xl transition-all hover:shadow-md bg-white border border-gray-100"
                      style={{ borderLeft: `4px solid ${color.border}` }}>
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-bold text-gray-800">{cls.name}</div>
                          <div className="text-sm text-gray-500 mt-0.5">{cls.time} · {cls.duration} min · {inst?.name}</div>
                        </div>
                        <div className="text-right">
                          <Badge variant={cls.difficulty === "Advanced" ? "danger" : cls.difficulty === "Intermediate" ? "warning" : "success"}>{cls.difficulty}</Badge>
                          <div className="text-xs mt-1" style={{ color: spotsLeft <= 3 ? "#dc2626" : "#6b7280" }}>{spotsLeft} spots</div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </PageWrap>
  );
};


/* --- 6b. Class Detail Modal --- */
const ClassDetailModal = ({ cls, open, onClose }) => {
  const { state, dispatch } = useContext(AppContext);
  const [toast, setToast] = useState(null);
  if (!cls) return null;

  const inst = state.instructors.find(i => i.id === cls.instructorId);
  const user = state.user;
  const isBooked = user?.bookings?.includes(cls.id);
  const spotsLeft = cls.capacity - cls.enrolled;
  const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;

  // Enforce Basic tier limit (4 classes/month)
  const bookingCount = user?.bookings?.length || 0;
  const atLimit = user?.tier === "Basic" && bookingCount >= 4 && !isBooked;

  const handleBook = () => {
    if (atLimit) {
      setToast({ msg: "Basic plan limit reached (4 classes/month). Upgrade to Premium for unlimited!", type: "warning" });
      return;
    }
    if (spotsLeft <= 0) {
      setToast({ msg: "This class is full!", type: "error" });
      return;
    }
    dispatch({ type: "BOOK_CLASS", classId: cls.id, memberId: user.id });
    setToast({ msg: "Class booked successfully!", type: "success" });
  };

  const handleUnbook = () => {
    dispatch({ type: "UNBOOK_CLASS", classId: cls.id, memberId: user.id });
    setToast({ msg: "Booking cancelled", type: "info" });
  };

  return (
    <Modal open={open} onClose={onClose} title={cls.name} wide>
      <div className="space-y-5">
        {/* Class info header */}
        <div className="flex flex-wrap gap-2">
          <Badge variant={cls.difficulty === "Advanced" ? "danger" : cls.difficulty === "Intermediate" ? "warning" : "success"}>{cls.difficulty}</Badge>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ background: color.bg, color: color.text }}>{cls.type}</span>
          <Badge variant="info">{cls.duration} min</Badge>
        </div>

        {/* Capacity bar */}
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Enrollment</span>
            <span className="font-semibold text-gray-700">{cls.enrolled}/{cls.capacity}</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{
              width: `${(cls.enrolled / cls.capacity) * 100}%`,
              background: spotsLeft <= 3 ? "#ef4444" : "linear-gradient(90deg, #14b8a6, #8b5cf6)"
            }} />
          </div>
          <p className="text-xs mt-1" style={{ color: spotsLeft <= 3 ? "#dc2626" : "#6b7280" }}>
            {spotsLeft} spots remaining
          </p>
        </div>

        {/* Schedule */}
        <div className="bg-gray-50 rounded-xl p-4">
          <p className="text-sm text-gray-600">
            <strong>{DAYS[cls.day]}</strong> at <strong>{cls.time}</strong> · {cls.duration} minutes
          </p>
          <p className="text-sm text-gray-600 mt-1">{WEEK_DATES[cls.day].toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-1">About this class</h4>
          <p className="text-sm text-gray-600">{cls.description}</p>
        </div>

        {/* Equipment */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-1">Equipment needed</h4>
          <p className="text-sm text-gray-600">{cls.equipment}</p>
        </div>

        {/* Instructor bio */}
        {inst && (
          <div className="bg-gray-50 rounded-xl p-4 flex items-start gap-3">
            <Avatar initials={inst.avatar} size="lg" color={color.border} />
            <div>
              <h4 className="font-bold text-gray-800">{inst.name}</h4>
              <p className="text-xs text-gray-500 mb-1">{inst.specialty} Specialist</p>
              <p className="text-sm text-gray-600">{inst.bio}</p>
            </div>
          </div>
        )}

        {/* Tier warning for Basic */}
        {atLimit && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
            ⚠️ You've reached your Basic plan limit of 4 classes this month. Upgrade to Premium for unlimited classes!
          </div>
        )}

        {/* Action buttons */}
        {state.role === "member" && (
          <div className="flex gap-3">
            {isBooked ? (
              <Btn variant="danger" onClick={handleUnbook} size="lg" className="flex-1">Unbook Class</Btn>
            ) : (
              <Btn onClick={handleBook} size="lg" className="flex-1" disabled={spotsLeft <= 0}>
                {spotsLeft <= 0 ? "Class Full" : "Book This Class"}
              </Btn>
            )}
            <Btn variant="secondary" onClick={onClose} size="lg">Close</Btn>
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </Modal>
  );
};


/* --- 6c. My Schedule --- */
const MySchedule = ({ onSelectClass }) => {
  const { state, dispatch } = useContext(AppContext);
  const user = state.user;
  const bookedClasses = state.classes
    .filter(c => user?.bookings?.includes(c.id))
    .sort((a, b) => a.day - b.day || a.time.localeCompare(b.time));

  return (
    <PageWrap>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Schedule</h2>
        <p className="text-gray-500 text-sm mt-1">{bookedClasses.length} class{bookedClasses.length !== 1 ? "es" : ""} booked this week</p>
      </div>

      {bookedClasses.length === 0 ? (
        <EmptyState title="No classes booked yet" subtitle="Browse the calendar to find your perfect class" />
      ) : (
        <div className="space-y-3">
          {bookedClasses.map(cls => {
            const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
            const inst = state.instructors.find(i => i.id === cls.instructorId);
            return (
              <div key={cls.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow"
                style={{ borderLeft: `4px solid ${color.border}` }}>
                <div className="flex-1 cursor-pointer" onClick={() => onSelectClass(cls)}>
                  <div className="font-bold text-gray-800">{cls.name}</div>
                  <div className="text-sm text-gray-500">{DAYS[cls.day]} at {cls.time} · {cls.duration} min · {inst?.name}</div>
                </div>
                <Btn variant="ghost" size="sm" onClick={() => dispatch({ type: "UNBOOK_CLASS", classId: cls.id, memberId: user.id })}>
                  ✕ Unbook
                </Btn>
              </div>
            );
          })}
        </div>
      )}
    </PageWrap>
  );
};


/* --- 6d. Profile Page --- */
const ProfilePage = () => {
  const { state } = useContext(AppContext);
  const user = state.user;
  const bookingCount = user?.bookings?.length || 0;
  const maxClasses = user?.tier === "Basic" ? 4 : "∞";
  const remaining = user?.tier === "Basic" ? Math.max(0, 4 - bookingCount) : "∞";

  return (
    <PageWrap>
      <div className="max-w-2xl mx-auto">
        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="h-24" style={{ background: "linear-gradient(135deg, #14b8a6, #8b5cf6)" }} />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex items-end gap-4 mb-4">
              <Avatar initials={user?.avatar} size="xl" />
              <div>
                <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>

            {/* Stats grid */}
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-gray-800">{bookingCount}</div>
                <div className="text-xs text-gray-500 mt-1">Classes Booked</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-gray-800">{remaining}</div>
                <div className="text-xs text-gray-500 mt-1">Remaining</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-2xl font-black text-gray-800">{maxClasses}</div>
                <div className="text-xs text-gray-500 mt-1">Monthly Limit</div>
              </div>
            </div>

            {/* Tier info */}
            <div className="mt-6 p-4 rounded-xl" style={{ background: user?.tier === "Premium" ? "linear-gradient(135deg, rgba(20,184,166,0.1), rgba(139,92,246,0.1))" : "#f9fafb" }}>
              <div className="flex items-center justify-between">
                <div>
                  <Badge variant={user?.tier === "Premium" ? "premium" : "default"}>{user?.tier} Plan</Badge>
                  <p className="text-sm text-gray-600 mt-2">
                    {user?.tier === "Basic" ? "4 classes per month" : "Unlimited classes per month"}
                  </p>
                </div>
                {user?.tier === "Basic" && (
                  <Btn variant="primary" size="sm">Upgrade to Premium</Btn>
                )}
              </div>
            </div>

            <div className="mt-4 text-xs text-gray-400">Member since {user?.joinDate}</div>
          </div>
        </div>
      </div>
    </PageWrap>
  );
};


/* --- 6e. Settings Page --- */
const SettingsPage = () => {
  const { state, dispatch } = useContext(AppContext);
  const user = state.user;
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "", phone: user?.phone || "" });
  const [toast, setToast] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cardNum, setCardNum] = useState("•••• •••• •••• 4242");
  const [activeSection, setActiveSection] = useState("profile");

  const handleSave = () => {
    dispatch({ type: "UPDATE_MEMBER", member: { id: user.id, ...form, avatar: form.name.split(" ").map(n => n[0]).join("").toUpperCase() } });
    setToast({ msg: "Profile updated!", type: "success" });
  };

  const handleCancel = () => {
    dispatch({ type: "CANCEL_MEMBERSHIP", memberId: user.id });
  };

  const sections = [
    { id: "profile", label: "Edit Profile", icon: "👤" },
    { id: "package", label: "Package", icon: "📦" },
    { id: "payment", label: "Payment", icon: "💳" },
    { id: "cancel", label: "Cancel Membership", icon: "🚪" },
  ];

  return (
    <PageWrap>
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>

        <div className="flex flex-col sm:flex-row gap-6">
          {/* Sidebar */}
          <div className="sm:w-48 shrink-0">
            <div className="flex sm:flex-col gap-1">
              {sections.map(s => (
                <button key={s.id} onClick={() => setActiveSection(s.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${activeSection === s.id ? "bg-teal-50 text-teal-700" : "text-gray-500 hover:bg-gray-50"}`}>
                  {s.icon} {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            {activeSection === "profile" && (
              <div className="space-y-4">
                <Input label="Full Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                <Input label="Email" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                <Input label="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                <Btn onClick={handleSave}>Save Changes</Btn>
              </div>
            )}

            {activeSection === "package" && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gray-50">
                  <p className="text-sm text-gray-600">Current Plan</p>
                  <p className="text-lg font-bold text-gray-800 mt-1">{user?.tier} — {user?.tier === "Basic" ? "$29/month" : "$59/month"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className={`p-4 rounded-xl border-2 ${user?.tier === "Basic" ? "border-teal-500 bg-teal-50" : "border-gray-200"}`}>
                    <h4 className="font-bold text-gray-800">Basic</h4>
                    <p className="text-2xl font-black text-gray-800 mt-1">$29<span className="text-sm font-normal text-gray-400">/mo</span></p>
                    <p className="text-xs text-gray-500 mt-2">4 classes per month</p>
                    {user?.tier !== "Basic" && <Btn variant="secondary" size="sm" className="mt-3" onClick={() => { dispatch({ type: "UPDATE_MEMBER", member: { id: user.id, tier: "Basic" } }); setToast({ msg: "Downgraded to Basic", type: "info" }); }}>Switch to Basic</Btn>}
                  </div>
                  <div className={`p-4 rounded-xl border-2 ${user?.tier === "Premium" ? "border-purple-500 bg-purple-50" : "border-gray-200"}`}>
                    <h4 className="font-bold text-gray-800">Premium</h4>
                    <p className="text-2xl font-black text-gray-800 mt-1">$59<span className="text-sm font-normal text-gray-400">/mo</span></p>
                    <p className="text-xs text-gray-500 mt-2">Unlimited classes</p>
                    {user?.tier !== "Premium" && <Btn size="sm" className="mt-3" onClick={() => { dispatch({ type: "UPDATE_MEMBER", member: { id: user.id, tier: "Premium" } }); setToast({ msg: "Upgraded to Premium!", type: "success" }); }}>Upgrade to Premium</Btn>}
                  </div>
                </div>
              </div>
            )}

            {activeSection === "payment" && (
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 rounded-xl flex items-center gap-3">
                  <div className="w-12 h-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded flex items-center justify-center text-white text-xs font-bold">VISA</div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700">{cardNum}</p>
                    <p className="text-xs text-gray-400">Expires 12/27</p>
                  </div>
                </div>
                <Input label="Card Number" value={cardNum} onChange={e => setCardNum(e.target.value)} placeholder="•••• •••• •••• ••••" />
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Expiry" placeholder="MM/YY" />
                  <Input label="CVC" placeholder="•••" />
                </div>
                <Btn onClick={() => setToast({ msg: "Card information updated", type: "success" })}>Update Card</Btn>
              </div>
            )}

            {activeSection === "cancel" && (
              <div className="space-y-4">
                {!showCancelConfirm ? (
                  <>
                    <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                      <h4 className="font-bold text-red-700">Cancel Membership</h4>
                      <p className="text-sm text-red-600 mt-1">This will remove your account and all bookings. This action cannot be undone.</p>
                    </div>
                    <Btn variant="danger" onClick={() => setShowCancelConfirm(true)}>Cancel My Membership</Btn>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-red-600 font-semibold">Are you absolutely sure? All your data will be permanently deleted.</p>
                    <div className="flex gap-3">
                      <Btn variant="danger" onClick={handleCancel}>Yes, Cancel</Btn>
                      <Btn variant="secondary" onClick={() => setShowCancelConfirm(false)}>Go Back</Btn>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </PageWrap>
  );
};


/* --- 6f. Coupons & Partnerships --- */
const CouponsPage = () => {
  const { state, dispatch } = useContext(AppContext);
  const [code, setCode] = useState("");
  const [toast, setToast] = useState(null);
  const [tab, setTab] = useState("coupons");

  const handleRedeem = () => {
    const coupon = state.coupons.find(c => c.code.toLowerCase() === code.toLowerCase());
    if (!coupon) { setToast({ msg: "Invalid coupon code", type: "error" }); return; }
    if (!coupon.valid) { setToast({ msg: "This coupon has expired or was already used", type: "warning" }); return; }
    dispatch({ type: "REDEEM_COUPON", id: coupon.id, memberId: state.user.id });
    setToast({ msg: `Coupon redeemed: ${coupon.discount}`, type: "success" });
    setCode("");
  };

  return (
    <PageWrap>
      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Deals & Coupons</h2>
        <p className="text-gray-500 text-sm mb-6">Redeem coupons and discover partner discounts</p>

        <TabBar tabs={[{ id: "coupons", label: "Coupons", icon: "🎟️" }, { id: "partners", label: "Partnerships", icon: "🤝" }]} active={tab} onChange={setTab} />

        {tab === "coupons" && (
          <div className="mt-6 space-y-4">
            {/* Redeem input */}
            <div className="bg-white rounded-xl border border-gray-100 p-4 flex gap-3">
              <Input value={code} onChange={e => setCode(e.target.value)} placeholder="Enter coupon code" className="flex-1" />
              <Btn onClick={handleRedeem}>Redeem</Btn>
            </div>

            {/* Available coupons */}
            <div className="space-y-3">
              {state.coupons.map(c => (
                <div key={c.id} className={`bg-white rounded-xl border p-4 flex items-center justify-between ${c.valid ? "border-gray-100" : "border-gray-100 opacity-50"}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="bg-gray-100 px-2 py-0.5 rounded text-sm font-bold text-gray-700">{c.code}</code>
                      <Badge variant={c.valid ? "success" : "default"}>{c.valid ? "Active" : "Used/Expired"}</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{c.discount}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Expires {c.expires}</p>
                  </div>
                  {c.valid && (
                    <Btn variant="secondary" size="sm" onClick={() => { setCode(c.code); handleRedeem(); }}>Apply</Btn>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "partners" && (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.partnerships.map(p => (
              <div key={p.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-3xl">{p.logo}</span>
                  <div>
                    <h4 className="font-bold text-gray-800">{p.name}</h4>
                    <p className="text-xs text-gray-400">{p.type}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600">{p.discount}</p>
                <div className="mt-3 flex items-center gap-2">
                  <code className="bg-teal-50 text-teal-700 px-2 py-0.5 rounded text-xs font-bold">{p.code}</code>
                  <span className="text-xs text-gray-400">Show at checkout</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </PageWrap>
  );
};


/* --- 6g. Integrations --- */
const IntegrationsPage = () => {
  const [connected, setConnected] = useState({ strava: false, garmin: false, nike: false });
  const [toast, setToast] = useState(null);

  const integrations = [
    { id: "strava", name: "Strava", desc: "Sync your cycling and running activities", icon: "🚴", color: "#fc4c02" },
    { id: "garmin", name: "Garmin Connect", desc: "Import workout data from your Garmin device", icon: "⌚", color: "#007dc5" },
    { id: "nike", name: "Nike Run Club", desc: "Share running stats and achievements", icon: "👟", color: "#111" },
  ];

  const toggle = (id) => {
    setConnected(p => ({ ...p, [id]: !p[id] }));
    setToast({ msg: connected[id] ? `${id} disconnected` : `${id} connected!`, type: connected[id] ? "info" : "success" });
  };

  return (
    <PageWrap>
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Integrations</h2>
        <p className="text-gray-500 text-sm mb-6">Connect your favorite fitness apps</p>

        <div className="space-y-4">
          {integrations.map(int => (
            <div key={int.id} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: int.color + "15" }}>{int.icon}</div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-800">{int.name}</h4>
                <p className="text-sm text-gray-500">{int.desc}</p>
              </div>
              <Btn variant={connected[int.id] ? "danger" : "success"} size="sm" onClick={() => toggle(int.id)}>
                {connected[int.id] ? "Disconnect" : "Connect"}
              </Btn>
            </div>
          ))}
        </div>

        {/* Simulated sync data */}
        {(connected.strava || connected.garmin || connected.nike) && (
          <div className="mt-8">
            <h3 className="font-bold text-gray-700 mb-3">Recent Synced Activities</h3>
            <div className="space-y-2">
              {connected.strava && (
                <div className="bg-orange-50 rounded-lg p-3 text-sm">🚴 <strong>Morning Ride</strong> — 15.3 km, 42 min — via Strava</div>
              )}
              {connected.garmin && (
                <div className="bg-blue-50 rounded-lg p-3 text-sm">⌚ <strong>Strength Training</strong> — 45 min, 320 cal — via Garmin</div>
              )}
              {connected.nike && (
                <div className="bg-gray-50 rounded-lg p-3 text-sm">👟 <strong>Evening Run</strong> — 5.2 km, 28 min — via Nike Run Club</div>
              )}
            </div>
          </div>
        )}
      </div>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </PageWrap>
  );
};


/* --- 6h. Chat (shared between member & admin) --- */
const ChatPage = () => {
  const { state, dispatch } = useContext(AppContext);
  const [selectedChat, setSelectedChat] = useState(null);
  const [newMsg, setNewMsg] = useState("");
  const [newChatTo, setNewChatTo] = useState("");
  const [showNewChat, setShowNewChat] = useState(false);
  const messagesEndRef = useRef(null);
  const userId = state.role === "admin" ? "admin" : state.user?.id;

  // Get unique conversation partners
  const conversations = useMemo(() => {
    const convMap = {};
    state.messages.forEach(m => {
      if (m.from !== userId && m.to !== userId) return;
      const partnerId = m.from === userId ? m.to : m.from;
      if (!convMap[partnerId]) convMap[partnerId] = [];
      convMap[partnerId].push(m);
    });
    return Object.entries(convMap).map(([pid, msgs]) => {
      const partner = pid === "admin"
        ? { id: "admin", name: "Studio Admin", avatar: "SA" }
        : state.members.find(m => m.id === pid) || state.instructors.find(i => i.id === pid) || { id: pid, name: pid, avatar: "?" };
      const lastMsg = msgs.sort((a, b) => b.timestamp - a.timestamp)[0];
      const unread = msgs.filter(m => m.to === userId && !m.read).length;
      return { partner, lastMsg, unread, messages: msgs.sort((a, b) => a.timestamp - b.timestamp) };
    }).sort((a, b) => b.lastMsg.timestamp - a.lastMsg.timestamp);
  }, [state.messages, userId]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [selectedChat, state.messages]);

  const sendMessage = () => {
    if (!newMsg.trim() || !selectedChat) return;
    dispatch({ type: "SEND_MESSAGE", message: { from: userId, to: selectedChat.partner.id, text: newMsg.trim() } });
    setNewMsg("");
  };

  const startNewChat = () => {
    if (!newChatTo) return;
    setSelectedChat({ partner: state.members.find(m => m.id === newChatTo) || state.instructors.find(i => i.id === newChatTo) || { id: newChatTo, name: newChatTo, avatar: "?" }, messages: [] });
    setShowNewChat(false);
    setNewChatTo("");
  };

  const activeConv = selectedChat ? conversations.find(c => c.partner.id === selectedChat.partner.id) || selectedChat : null;

  // Mark messages as read when opening conversation
  useEffect(() => {
    if (activeConv) {
      (activeConv.messages || []).forEach(m => {
        if (m.to === userId && !m.read) dispatch({ type: "MARK_READ", id: m.id });
      });
    }
  }, [activeConv, userId, dispatch]);

  return (
    <PageWrap>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-gray-800">Messages</h2>
          <Btn variant="secondary" size="sm" onClick={() => setShowNewChat(true)}>+ New Chat</Btn>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex" style={{ height: "500px" }}>
          {/* Conversation list */}
          <div className={`w-full sm:w-72 shrink-0 border-r border-gray-100 overflow-y-auto ${selectedChat ? "hidden sm:block" : ""}`}>
            {conversations.length === 0 ? (
              <div className="p-6 text-center text-gray-400 text-sm">No messages yet</div>
            ) : conversations.map(conv => (
              <button key={conv.partner.id} onClick={() => setSelectedChat(conv)}
                className={`w-full text-left p-4 border-b border-gray-50 hover:bg-gray-50 transition flex items-center gap-3 ${selectedChat?.partner.id === conv.partner.id ? "bg-teal-50" : ""}`}>
                <Avatar initials={conv.partner.avatar} size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-800 truncate">{conv.partner.name}</span>
                    {conv.unread > 0 && <span className="w-5 h-5 bg-teal-500 text-white text-[10px] rounded-full flex items-center justify-center">{conv.unread}</span>}
                  </div>
                  <p className="text-xs text-gray-400 truncate">{conv.lastMsg.text}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Chat area */}
          <div className={`flex-1 flex flex-col ${!selectedChat ? "hidden sm:flex" : "flex"}`}>
            {activeConv ? (
              <>
                <div className="p-4 border-b border-gray-100 flex items-center gap-3">
                  <button className="sm:hidden text-gray-400" onClick={() => setSelectedChat(null)}>←</button>
                  <Avatar initials={activeConv.partner.avatar} size="sm" />
                  <span className="font-semibold text-gray-800">{activeConv.partner.name}</span>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {(activeConv.messages || []).map(m => (
                    <div key={m.id} className={`flex ${m.from === userId ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${m.from === userId
                        ? "bg-gradient-to-r from-teal-500 to-purple-500 text-white rounded-br-md"
                        : "bg-gray-100 text-gray-800 rounded-bl-md"}`}>
                        {m.text}
                        <div className={`text-[10px] mt-1 ${m.from === userId ? "text-white/60" : "text-gray-400"}`}>
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                <div className="p-4 border-t border-gray-100 flex gap-2">
                  <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Type a message..."
                    onKeyDown={e => e.key === "Enter" && sendMessage()}
                    className="flex-1 px-4 py-2 bg-gray-50 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-400" />
                  <Btn onClick={sendMessage} size="sm">Send</Btn>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <EmptyState title="Select a conversation" subtitle="Or start a new chat" />
              </div>
            )}
          </div>
        </div>

        {/* New chat modal */}
        <Modal open={showNewChat} onClose={() => setShowNewChat(false)} title="New Message">
          <div className="space-y-4">
            <Select label="Send to" value={newChatTo} onChange={e => setNewChatTo(e.target.value)}
              options={[
                { value: "", label: "Select recipient..." },
                ...(state.role === "member" ? [{ value: "admin", label: "Studio Admin" }] : []),
                ...state.members.filter(m => m.id !== userId).map(m => ({ value: m.id, label: m.name })),
                ...state.instructors.map(i => ({ value: i.id, label: `${i.name} (Instructor)` })),
              ]} />
            <Btn onClick={startNewChat} disabled={!newChatTo}>Start Conversation</Btn>
          </div>
        </Modal>
      </div>
    </PageWrap>
  );
};


/* ──────────────────────────────────────────────
   §7  ADMIN VIEWS
   ────────────────────────────────────────────── */

/* --- 7a. Class Manager (CRUD) --- */
const ClassManager = () => {
  const { state, dispatch } = useContext(AppContext);
  const [editing, setEditing] = useState(null); // null = list view, "new" = adding, object = editing
  const [toast, setToast] = useState(null);
  const blank = { name: "", type: "Yoga", instructorId: "inst1", day: 0, time: "09:00", duration: 45, capacity: 20, difficulty: "Beginner", description: "", equipment: "" };
  const [form, setForm] = useState(blank);

  const openEdit = (cls) => { setForm(cls); setEditing(cls); };
  const openNew = () => { setForm(blank); setEditing("new"); };

  const handleSave = () => {
    if (!form.name) { setToast({ msg: "Class name is required", type: "error" }); return; }
    if (editing === "new") {
      dispatch({ type: "ADD_CLASS", cls: form });
      setToast({ msg: "Class added!", type: "success" });
    } else {
      dispatch({ type: "EDIT_CLASS", cls: form });
      setToast({ msg: "Class updated!", type: "success" });
    }
    setEditing(null);
  };

  const handleDelete = (id) => {
    dispatch({ type: "DELETE_CLASS", id });
    setToast({ msg: "Class deleted", type: "info" });
  };

  return (
    <PageWrap>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Class Manager</h2>
          <p className="text-gray-500 text-sm">{state.classes.length} classes this week</p>
        </div>
        <Btn onClick={openNew}>+ Add Class</Btn>
      </div>

      {/* Class list */}
      <div className="space-y-3">
        {state.classes.map(cls => {
          const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
          const inst = state.instructors.find(i => i.id === cls.instructorId);
          return (
            <div key={cls.id} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-sm transition"
              style={{ borderLeft: `4px solid ${color.border}` }}>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-gray-800">{cls.name}</span>
                  <Badge variant={cls.difficulty === "Advanced" ? "danger" : cls.difficulty === "Intermediate" ? "warning" : "success"}>{cls.difficulty}</Badge>
                </div>
                <p className="text-sm text-gray-500 mt-0.5">{DAYS[cls.day]} {cls.time} · {cls.duration}m · {inst?.name} · {cls.enrolled}/{cls.capacity} enrolled</p>
              </div>
              <div className="flex gap-2">
                <Btn variant="ghost" size="sm" onClick={() => openEdit(cls)}>Edit</Btn>
                <Btn variant="ghost" size="sm" onClick={() => handleDelete(cls.id)}>🗑</Btn>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add New Class" : "Edit Class"} wide>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Class Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          <Select label="Type" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
            options={Object.keys(CLASS_COLORS).map(t => ({ value: t, label: t }))} />
          <Select label="Instructor" value={form.instructorId} onChange={e => setForm(p => ({ ...p, instructorId: e.target.value }))}
            options={state.instructors.map(i => ({ value: i.id, label: i.name }))} />
          <Select label="Day" value={form.day} onChange={e => setForm(p => ({ ...p, day: parseInt(e.target.value) }))}
            options={DAYS.map((d, i) => ({ value: i, label: d }))} />
          <Input label="Time" type="time" value={form.time} onChange={e => setForm(p => ({ ...p, time: e.target.value }))} />
          <Select label="Duration" value={form.duration} onChange={e => setForm(p => ({ ...p, duration: parseInt(e.target.value) }))}
            options={[{ value: 30, label: "30 min" }, { value: 45, label: "45 min" }, { value: 60, label: "60 min" }]} />
          <Input label="Capacity" type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: parseInt(e.target.value) }))} />
          <Select label="Difficulty" value={form.difficulty} onChange={e => setForm(p => ({ ...p, difficulty: e.target.value }))}
            options={["Beginner", "Intermediate", "Advanced"].map(d => ({ value: d, label: d }))} />
          <div className="sm:col-span-2">
            <Input label="Description" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="sm:col-span-2">
            <Input label="Equipment" value={form.equipment} onChange={e => setForm(p => ({ ...p, equipment: e.target.value }))} />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Btn onClick={handleSave}>{editing === "new" ? "Add Class" : "Save Changes"}</Btn>
          <Btn variant="secondary" onClick={() => setEditing(null)}>Cancel</Btn>
        </div>
      </Modal>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </PageWrap>
  );
};


/* --- 7b. Member Directory --- */
const MemberDirectory = () => {
  const { state } = useContext(AppContext);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = state.members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) || m.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageWrap>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Member Directory</h2>
          <p className="text-gray-500 text-sm">{state.members.length} members</p>
        </div>
        <div className="w-64">
          <Input placeholder="Search members..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Member</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tier</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Bookings</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m.id} onClick={() => setSelected(m)} className="border-t border-gray-50 hover:bg-gray-50 cursor-pointer transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar initials={m.avatar} size="sm" />
                      <div>
                        <div className="text-sm font-semibold text-gray-800">{m.name}</div>
                        <div className="text-xs text-gray-400">{m.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3"><Badge variant={m.tier === "Premium" ? "premium" : "default"}>{m.tier}</Badge></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{m.joinDate}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-700">{m.bookings.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Member detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Member Details">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar initials={selected.avatar} size="lg" />
              <div>
                <h3 className="text-lg font-bold text-gray-800">{selected.name}</h3>
                <p className="text-sm text-gray-500">{selected.email}</p>
                <Badge variant={selected.tier === "Premium" ? "premium" : "default"}>{selected.tier}</Badge>
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Booking History</h4>
              {selected.bookings.length === 0 ? (
                <p className="text-sm text-gray-400">No bookings yet</p>
              ) : (
                <div className="space-y-2">
                  {selected.bookings.map(bid => {
                    const cls = state.classes.find(c => c.id === bid);
                    if (!cls) return null;
                    return (
                      <div key={bid} className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="w-2 h-2 rounded-full" style={{ background: (CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga).border }} />
                        {cls.name} — {DAYS[cls.day]} {cls.time}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400">Member since {selected.joinDate}</p>
          </div>
        )}
      </Modal>
    </PageWrap>
  );
};


/* --- 7c. Daily View Dashboard --- */
const DailyView = () => {
  const { state } = useContext(AppContext);
  const today = new Date().getDay();
  const todayIndex = today === 0 ? 6 : today - 1;
  const todayClasses = state.classes.filter(c => c.day === todayIndex).sort((a, b) => a.time.localeCompare(b.time));

  return (
    <PageWrap>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Today's Schedule</h2>
        <p className="text-gray-500 text-sm">{DAYS[todayIndex]}, {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })} — {todayClasses.length} classes</p>
      </div>

      {todayClasses.length === 0 ? (
        <EmptyState title="No classes scheduled today" subtitle="Add a class for today in the Class Manager" />
      ) : (
        <div className="space-y-4">
          {todayClasses.map(cls => {
            const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
            const inst = state.instructors.find(i => i.id === cls.instructorId);
            const pct = (cls.enrolled / cls.capacity) * 100;
            return (
              <div key={cls.id} className="bg-white rounded-xl border border-gray-100 p-5" style={{ borderLeft: `4px solid ${color.border}` }}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-800">{cls.name}</h3>
                    <p className="text-sm text-gray-500">{cls.time} · {cls.duration} min · {inst?.name}</p>
                  </div>
                  <Badge variant={cls.difficulty === "Advanced" ? "danger" : cls.difficulty === "Intermediate" ? "warning" : "success"}>{cls.difficulty}</Badge>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{
                      width: `${pct}%`,
                      background: pct > 90 ? "#ef4444" : pct > 70 ? "#f59e0b" : "linear-gradient(90deg, #14b8a6, #8b5cf6)"
                    }} />
                  </div>
                  <span className="text-sm font-bold text-gray-700 whitespace-nowrap">{cls.enrolled}/{cls.capacity}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </PageWrap>
  );
};


/* --- 7d. Instructor Panel --- */
const InstructorPanel = () => {
  const { state } = useContext(AppContext);

  return (
    <PageWrap>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Instructors</h2>
        <p className="text-gray-500 text-sm">{state.instructors.length} instructors on staff</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.instructors.map(inst => {
          const classCount = state.classes.filter(c => c.instructorId === inst.id).length;
          const instClasses = state.classes.filter(c => c.instructorId === inst.id);
          const color = CLASS_COLORS[inst.specialty] || CLASS_COLORS.Yoga;
          return (
            <div key={inst.id} className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center gap-3 mb-3">
                <Avatar initials={inst.avatar} size="lg" color={color.border} />
                <div>
                  <h4 className="font-bold text-gray-800">{inst.name}</h4>
                  <p className="text-xs text-gray-500">{inst.specialty} Specialist</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{inst.bio}</p>
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="font-bold text-gray-700">{classCount}</span>
                  <span className="text-gray-400 ml-1">classes this week</span>
                </div>
              </div>
              {instClasses.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-50 space-y-1">
                  {instClasses.map(c => (
                    <div key={c.id} className="text-xs text-gray-500">{DAY_ABBR[c.day]} {c.time} — {c.name}</div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PageWrap>
  );
};


/* --- 7e. Analytics Dashboard --- */
const AnalyticsDashboard = () => {
  const { state } = useContext(AppContext);

  // Most popular classes (by enrollment)
  const classByPopularity = [...state.classes].sort((a, b) => b.enrolled - a.enrolled);

  // Most active members (by bookings)
  const membersByActivity = [...state.members].sort((a, b) => b.bookings.length - a.bookings.length).slice(0, 10);

  // Busiest instructors
  const instructorLoad = state.instructors.map(i => ({
    ...i,
    classCount: state.classes.filter(c => c.instructorId === i.id).length,
    totalStudents: state.classes.filter(c => c.instructorId === i.id).reduce((s, c) => s + c.enrolled, 0),
  })).sort((a, b) => b.totalStudents - a.totalStudents);

  // Class type distribution
  const typeDistribution = {};
  state.classes.forEach(c => { typeDistribution[c.type] = (typeDistribution[c.type] || 0) + c.enrolled; });

  // Overall stats
  const totalEnrolled = state.classes.reduce((s, c) => s + c.enrolled, 0);
  const totalCapacity = state.classes.reduce((s, c) => s + c.capacity, 0);
  const avgOccupancy = totalCapacity > 0 ? Math.round((totalEnrolled / totalCapacity) * 100) : 0;
  const premiumCount = state.members.filter(m => m.tier === "Premium").length;

  return (
    <PageWrap>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>
        <p className="text-gray-500 text-sm">Studio performance insights</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Members", value: state.members.length, icon: "👥" },
          { label: "Avg Occupancy", value: `${avgOccupancy}%`, icon: "📊" },
          { label: "Active Classes", value: state.classes.length, icon: "🏋️" },
          { label: "Premium Members", value: premiumCount, icon: "⭐" },
        ].map((kpi, i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="text-2xl mb-2">{kpi.icon}</div>
            <div className="text-2xl font-black text-gray-800">{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-1">{kpi.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Most popular classes */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-gray-700 mb-4">Most Popular Classes</h3>
          <div className="space-y-3">
            {classByPopularity.slice(0, 5).map((cls, i) => {
              const color = CLASS_COLORS[cls.type] || CLASS_COLORS.Yoga;
              const pct = (cls.enrolled / cls.capacity) * 100;
              return (
                <div key={cls.id} className="flex items-center gap-3">
                  <span className="text-lg font-black text-gray-300 w-6">{i + 1}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-700">{cls.name}</span>
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: color.bg, color: color.text }}>{cls.type}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color.border }} />
                      </div>
                      <span className="text-xs text-gray-500">{cls.enrolled}/{cls.capacity}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Class type distribution */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-gray-700 mb-4">Enrollment by Class Type</h3>
          <div className="space-y-3">
            {Object.entries(typeDistribution).sort((a, b) => b[1] - a[1]).map(([type, count]) => {
              const color = CLASS_COLORS[type] || CLASS_COLORS.Yoga;
              const maxCount = Math.max(...Object.values(typeDistribution));
              return (
                <div key={type} className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 w-24">{type}</span>
                  <div className="flex-1 h-6 bg-gray-50 rounded-lg overflow-hidden">
                    <div className="h-full rounded-lg flex items-center px-2 transition-all duration-500" style={{ width: `${(count / maxCount) * 100}%`, background: color.border }}>
                      <span className="text-[10px] font-bold text-white">{count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Most active members */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-gray-700 mb-4">Most Active Members</h3>
          <div className="space-y-2">
            {membersByActivity.slice(0, 6).map((m, i) => (
              <div key={m.id} className="flex items-center gap-3 py-1">
                <span className="text-sm font-black text-gray-300 w-5">{i + 1}</span>
                <Avatar initials={m.avatar} size="sm" />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-gray-700">{m.name}</span>
                  <span className="text-xs text-gray-400 ml-2">{m.tier}</span>
                </div>
                <span className="text-sm font-bold text-gray-700">{m.bookings.length} <span className="text-xs text-gray-400">bookings</span></span>
              </div>
            ))}
          </div>
        </div>

        {/* Instructor engagement */}
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h3 className="font-bold text-gray-700 mb-4">Instructor Engagement</h3>
          <div className="space-y-2">
            {instructorLoad.slice(0, 6).map(inst => {
              const color = CLASS_COLORS[inst.specialty] || CLASS_COLORS.Yoga;
              return (
                <div key={inst.id} className="flex items-center gap-3 py-1">
                  <Avatar initials={inst.avatar} size="sm" color={color.border} />
                  <div className="flex-1">
                    <span className="text-sm font-semibold text-gray-700">{inst.name}</span>
                  </div>
                  <div className="text-right text-xs">
                    <span className="font-bold text-gray-700">{inst.classCount}</span><span className="text-gray-400"> classes</span>
                    <span className="mx-1 text-gray-300">·</span>
                    <span className="font-bold text-gray-700">{inst.totalStudents}</span><span className="text-gray-400"> students</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </PageWrap>
  );
};


/* ──────────────────────────────────────────────
   §8  MAIN APP — routing, tab management
   ────────────────────────────────────────────── */

const MEMBER_TABS = [
  { id: "calendar", label: "Calendar", icon: "📅" },
  { id: "schedule", label: "My Schedule", icon: "🗓" },
  { id: "profile", label: "Profile", icon: "👤" },
  { id: "settings", label: "Settings", icon: "⚙️" },
  { id: "coupons", label: "Deals", icon: "🎟️" },
  { id: "integrations", label: "Integrations", icon: "🔗" },
  { id: "chat", label: "Chat", icon: "💬" },
];

const ADMIN_TABS = [
  { id: "classes", label: "Classes", icon: "🏋️" },
  { id: "members", label: "Members", icon: "👥" },
  { id: "daily", label: "Today", icon: "📋" },
  { id: "instructors", label: "Instructors", icon: "🎓" },
  { id: "analytics", label: "Analytics", icon: "📊" },
  { id: "chat", label: "Chat", icon: "💬" },
];

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [currentTab, setCurrentTab] = useState("calendar");
  const [selectedClass, setSelectedClass] = useState(null);

  // Reset tab when role changes
  useEffect(() => {
    setCurrentTab(state.role === "admin" ? "classes" : "calendar");
  }, [state.role]);

  const tabs = state.role === "admin" ? ADMIN_TABS : MEMBER_TABS;

  const handleSelectClass = (cls) => setSelectedClass(cls);

  // Render current tab view
  const renderView = () => {
    if (state.role === "member") {
      switch (currentTab) {
        case "calendar": return <ClassCalendar onSelectClass={handleSelectClass} />;
        case "schedule": return <MySchedule onSelectClass={handleSelectClass} />;
        case "profile": return <ProfilePage />;
        case "settings": return <SettingsPage />;
        case "coupons": return <CouponsPage />;
        case "integrations": return <IntegrationsPage />;
        case "chat": return <ChatPage />;
        default: return <ClassCalendar onSelectClass={handleSelectClass} />;
      }
    } else {
      switch (currentTab) {
        case "classes": return <ClassManager />;
        case "members": return <MemberDirectory />;
        case "daily": return <DailyView />;
        case "instructors": return <InstructorPanel />;
        case "analytics": return <AnalyticsDashboard />;
        case "chat": return <ChatPage />;
        default: return <ClassManager />;
      }
    }
  };

  // Not logged in → show login page
  if (!state.user) {
    return (
      <AppContext.Provider value={{ state, dispatch }}>
        <LoginPage />
      </AppContext.Provider>
    );
  }

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      <div className="min-h-screen bg-gray-50">
        <Header currentTab={currentTab} setTab={setCurrentTab} tabs={tabs} />
        <main className="max-w-7xl mx-auto px-4 py-6">
          {renderView()}
        </main>
        <ClassDetailModal cls={selectedClass} open={!!selectedClass} onClose={() => setSelectedClass(null)} />
      </div>

      {/* Global animations */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.2s ease-out; }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
    </AppContext.Provider>
  );
}
