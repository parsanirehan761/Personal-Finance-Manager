import { useMemo, useState } from "react";
import {
  ArrowDownLeft,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  BriefcaseBusiness,
  CarFront,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Fingerprint,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Target,
  Utensils,
  Wallet,
  X,
} from "lucide-react";

type Category = "Housing" | "Food & drink" | "Shopping" | "Transport" | "Income" | "Health";
type Transaction = {
  id: string;
  name: string;
  detail: string;
  category: Category;
  date: string;
  amount: number;
  type: "income" | "expense";
};
type Page = "Overview" | "Transactions" | "Budgets" | "Goals";

function dateOffset(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "2-digit", year: "numeric" }).format(date);
}

function monthOffset(offset: number) {
  const date = new Date();
  date.setMonth(date.getMonth() + offset);
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

const initialTransactions: Transaction[] = [
  { id: "1", name: "Whole Foods Market", detail: "•• 4829 · Groceries", category: "Food & drink", date: "Today, 10:42 AM", amount: 86.4, type: "expense" },
  { id: "2", name: "Salary deposit", detail: "Acme Studio · Checking", category: "Income", date: "Today, 9:15 AM", amount: 4250, type: "income" },
  { id: "3", name: "Blue Bottle Coffee", detail: "•• 4829 · Coffee", category: "Food & drink", date: "Yesterday", amount: 8.75, type: "expense" },
  { id: "4", name: "Monthly rent", detail: "•• 4829 · Housing", category: "Housing", date: dateOffset(4), amount: 1850, type: "expense" },
  { id: "5", name: "Everlane", detail: "•• 4829 · Clothing", category: "Shopping", date: dateOffset(5), amount: 128.5, type: "expense" },
  { id: "6", name: "Uber", detail: "•• 4829 · Ride share", category: "Transport", date: dateOffset(6), amount: 24.9, type: "expense" },
  { id: "7", name: "Freelance project", detail: "Client payment · Checking", category: "Income", date: dateOffset(7), amount: 780, type: "income" },
];

const categoryStyles: Record<Category, { icon: typeof Home; color: string }> = {
  Housing: { icon: Home, color: "lilac" },
  "Food & drink": { icon: Utensils, color: "mint" },
  Shopping: { icon: ShoppingBag, color: "blue" },
  Transport: { icon: CarFront, color: "orange" },
  Income: { icon: BriefcaseBusiness, color: "gold" },
  Health: { icon: BadgeCheck, color: "rose" },
};

const chartValues = [36, 44, 38, 57, 48, 62, 54, 72, 59, 78, 64, 86];
const spending = [
  { name: "Housing", amount: 1850, total: 2200, color: "gold", icon: Home },
  { name: "Food & drink", amount: 642, total: 800, color: "mint", icon: Utensils },
  { name: "Shopping", amount: 384, total: 600, color: "blue", icon: ShoppingBag },
  { name: "Transport", amount: 226, total: 350, color: "orange", icon: CarFront },
];

function money(value: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value);
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [signedIn, setSignedIn] = useState(() => localStorage.getItem("moneta-session") === "active");
  const [transactions, setTransactions] = useState<Transaction[]>(() => readStorage("moneta-transactions", initialTransactions));
  const [page, setPage] = useState<Page>("Overview");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");

  const visibleTransactions = useMemo(() => transactions.filter((item) =>
    `${item.name} ${item.category} ${item.detail}`.toLowerCase().includes(query.toLowerCase()),
  ), [transactions, query]);

  function signIn(email: string) {
    localStorage.setItem("moneta-session", "active");
    localStorage.setItem("moneta-user", email || "alex.morgan@email.com");
    setSignedIn(true);
  }

  function signOut() {
    localStorage.removeItem("moneta-session");
    setSignedIn(false);
  }

  function addTransaction(transaction: Transaction) {
    const next = [transaction, ...transactions];
    setTransactions(next);
    localStorage.setItem("moneta-transactions", JSON.stringify(next));
    setShowAdd(false);
    setToast("Transaction added");
    window.setTimeout(() => setToast(""), 2600);
  }

  if (!signedIn) return <Login onSignIn={signIn} />;

  const displayName = (localStorage.getItem("moneta-user") || "Alex Morgan").split("@")[0].replace(/[._]/g, " ");
  const firstName = displayName.split(" ")[0];

  return (
    <div className="app-shell">
      {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-icon"><Wallet size={19} strokeWidth={1.7} /></span>
          <span>moneta<span className="brand-period">.</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {([
            ["Overview", LayoutDashboard],
            ["Transactions", ArrowDownLeft],
            ["Budgets", SlidersHorizontal],
            ["Goals", Target],
          ] as const).map(([label, Icon]) => (
            <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => { setPage(label); setMobileNav(false); }}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
              {label === "Transactions" && <span className="nav-count">{transactions.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <span className="upgrade-orb"><Sparkles size={16} /></span>
            <div className="upgrade-title">Make money feel simpler.</div>
            <p>Your financial life, beautifully in balance.</p>
            <button onClick={() => { setPage("Goals"); setMobileNav(false); }}>Explore your goals <ArrowRight size={14} /></button>
          </div>
          <button className="nav-item settings-link" onClick={() => setToast("Your account is up to date")}><Settings size={18} /><span>Settings</span></button>
          <div className="profile-row">
            <div className="avatar">AM</div>
            <div className="profile-copy"><strong>Alex Morgan</strong><span>Personal account</span></div>
            <button className="icon-button profile-menu" aria-label="Sign out" onClick={signOut}><LogOut size={16} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Open menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{page}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={16} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." aria-label="Search transactions" />
              <kbd>⌘ K</kbd>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setToast("You're all caught up")}><Bell size={18} /><i /></button>
            <div className="top-avatar">AM</div>
          </div>
        </header>

        <div className="page-content">
          {page === "Overview" && <Overview
            firstName={firstName}
            transactions={visibleTransactions}
            hideBalance={hideBalance}
            onToggleBalance={() => setHideBalance(!hideBalance)}
            onAdd={() => setShowAdd(true)}
            onPage={setPage}
          />}
          {page === "Transactions" && <TransactionsPage transactions={visibleTransactions} onAdd={() => setShowAdd(true)} />}
          {page === "Budgets" && <BudgetsPage />}
          {page === "Goals" && <GoalsPage />}
        </div>
      </main>
      {showAdd && <TransactionModal onClose={() => setShowAdd(false)} onSave={addTransaction} />}
      {toast && <div className="toast"><BadgeCheck size={17} />{toast}</div>}
    </div>
  );
}

function Login({ onSignIn }: { onSignIn: (email: string) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address to continue.");
      return;
    }
    if (!password) {
      setError("Enter your password or use the demo account.");
      return;
    }
    onSignIn(email.trim());
  }

  return (
    <div className="login-layout">
      <section className="login-visual">
        <div className="visual-grain" />
        <a className="brand login-brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-icon"><Wallet size={19} strokeWidth={1.7} /></span><span>moneta<span className="brand-period">.</span></span>
        </a>
        <div className="login-presentation">
          <div className="eyebrow"><span /> YOUR MONEY, IN GOOD COMPANY</div>
          <h1>A little more<br />room to <em>flourish.</em></h1>
          <p>Thoughtful tools for the life you’re building. See the whole picture, feel good about the details.</p>
          <div className="preview-card">
            <div className="preview-top"><span>YOUR TOTAL BALANCE</span><span className="preview-live"><i /> LIVE OVERVIEW</span></div>
            <div className="preview-balance">$24,680<span>.42</span></div>
            <div className="preview-chart">
              {chartValues.map((value, index) => <span key={index} style={{ height: `${value}%` }} className={index === 9 ? "chart-highlight" : ""} />)}
            </div>
            <div className="preview-bottom"><span>Jan 01</span><strong><ArrowUpRight size={14} /> 12.8% <small>this month</small></strong><span>Jun 30</span></div>
          </div>
          <div className="trust-row"><div className="trust-avatars"><span>J</span><span>M</span><span>A</span><span>+</span></div><span>Join <strong>12,000+</strong> people feeling better about money</span></div>
        </div>
        <div className="visual-footer"><span>© {new Date().getFullYear()} Moneta</span><span><ShieldCheck size={14} /> Your data stays in this browser</span></div>
      </section>

      <section className="login-form-side">
        <div className="form-side-top"><span>New to Moneta?</span><button className="text-button" onClick={() => { setEmail("hello@example.com"); setPassword("moneta-demo"); }}>Explore the demo <ArrowUpRight size={14} /></button></div>
        <div className="login-form-wrap">
          <div className="welcome-icon"><Fingerprint size={22} strokeWidth={1.5} /></div>
          <div className="eyebrow form-eyebrow">WELCOME BACK</div>
          <h2>Good to see you.</h2>
          <p className="form-subtitle">Let’s pick up where you left off.</p>
          <form onSubmit={submit}>
            <label className="field-label" htmlFor="email">Email address</label>
            <input id="email" type="email" className="form-input" placeholder="you@example.com" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} />
            <div className="password-label"><label className="field-label" htmlFor="password">Password</label>            <button className="text-button forgot-button" type="button" onClick={() => setError("Password recovery is not available in demo mode.")}>Forgot password?</button></div>
            <div className="password-wrap">
              <input id="password" type={showPassword ? "text" : "password"} className="form-input" placeholder="Enter your password" value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} />
              <button type="button" className="show-password" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
            {error && <div className="form-error">{error}</div>}
            <button type="submit" className="primary-button login-submit">Sign in <ArrowRight size={16} /></button>
          </form>
          <div className="or-divider"><span />or<span /></div>
          <button className="demo-link" onClick={() => onSignIn("alex.morgan@email.com")}>Just looking around? <strong>Enter demo workspace</strong></button>
          <div className="login-security"><ShieldCheck size={14} /> Demo data is stored in this browser <span>·</span> No bank connection</div>
        </div>
        <div className="form-side-footer"><button onClick={() => setError("Help center: support@moneta.app")}>Help center</button><span>·</span><button onClick={() => setError("Terms and privacy information is available at moneta.app/legal.")}>Privacy & terms</button><span>·</span><span>English (US) <ChevronDown size={12} /></span></div>
      </section>
    </div>
  );
}

function Overview({ firstName, transactions, hideBalance, onToggleBalance, onAdd, onPage }: {
  firstName: string; transactions: Transaction[]; hideBalance: boolean; onToggleBalance: () => void; onAdd: () => void; onPage: (page: Page) => void;
}) {
  return (
    <>
      <div className="welcome-row">
        <div><div className="date-line">{new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date()).toUpperCase()} <span className="date-dot" /> FINANCIAL SNAPSHOT</div><h1>Good morning, {firstName}<span className="wave">✦</span></h1><p>Here’s what’s happening with your money today.</p></div>
        <button className="primary-button add-button" onClick={onAdd}><Plus size={17} /> Add transaction</button>
      </div>
      <div className="metric-grid">
        <article className="metric-card balance-card">
          <div className="metric-heading"><span>Total balance</span><span className="metric-icon gold-icon"><Wallet size={17} /></span></div>
          <div className="balance-line"><strong>{hideBalance ? "••••••" : "$24,680"}<span>{hideBalance ? "" : ".42"}</span></strong><button className="balance-eye" aria-label="Toggle balance visibility" onClick={onToggleBalance}>{hideBalance ? <EyeOff size={16} /> : <Eye size={16} />}</button></div>
          <div className="metric-foot"><span className="change-pill"><ArrowUpRight size={13} /> 8.2%</span><span>vs. last month</span><div className="mini-chart">{[30, 48, 39, 61, 43, 74, 56, 87, 67, 100].map((height, i) => <span key={i} style={{ height: `${height}%` }} />)}</div></div>
        </article>
        <article className="metric-card">
          <div className="metric-heading"><span>Income this month</span><span className="metric-icon mint-icon"><ArrowDownLeft size={17} /></span></div>
          <div className="metric-number">$5,030<span>.00</span></div>
          <div className="metric-foot"><span className="change-pill"><ArrowUpRight size={13} /> 12.4%</span><span>vs. last month</span><span className="foot-note">2 deposits</span></div>
        </article>
        <article className="metric-card">
          <div className="metric-heading"><span>Spent this month</span><span className="metric-icon coral-icon"><ArrowUpRight size={17} /></span></div>
          <div className="metric-number">$3,246<span>.80</span></div>
          <div className="metric-foot"><span className="change-pill negative"><ArrowDownRight size={13} /> 4.3%</span><span>vs. last month</span><span className="foot-note">On track</span></div>
        </article>
        <article className="metric-card savings-card">
          <div className="metric-heading"><span>Monthly savings</span><span className="metric-icon blue-icon"><Sparkles size={17} /></span></div>
          <div className="metric-number">$1,783<span>.20</span></div>
          <div className="metric-foot"><span className="change-pill"><ArrowUpRight size={13} /> 18.6%</span><span>vs. last month</span><span className="foot-note">35% of income</span></div>
        </article>
      </div>
      <div className="dashboard-grid">
        <section className="panel cashflow-panel">
          <div className="panel-heading"><div><h2>Cash flow</h2><p>Your income and expenses over time</p></div><button className="select-button">Last 6 months <ChevronDown size={14} /></button></div>
          <div className="chart-legend"><span><i className="legend-income" /> Income <strong>$30,280</strong></span><span><i className="legend-expense" /> Expenses <strong>$19,460</strong></span></div>
          <div className="line-chart">
            <div className="chart-y-labels"><span>$8k</span><span>$6k</span><span>$4k</span><span>$2k</span><span>$0</span></div>
            <svg viewBox="0 0 720 220" preserveAspectRatio="none" role="img" aria-label="Income and expenses cash flow line chart">
              <defs><linearGradient id="incomeFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#d7bb71" stopOpacity=".17" /><stop offset="100%" stopColor="#d7bb71" stopOpacity="0" /></linearGradient></defs>
              {[30, 75, 120, 165, 210].map((y) => <line key={y} x1="0" x2="720" y1={y} y2={y} className="grid-line" />)}
              <path d="M0 166 C36 152 58 154 86 137 S141 160 172 122 S230 114 258 104 S316 136 345 94 S396 113 430 77 S487 90 516 58 S578 78 601 52 S665 49 720 23 L720 220 L0 220Z" fill="url(#incomeFill)" />
              <path d="M0 166 C36 152 58 154 86 137 S141 160 172 122 S230 114 258 104 S316 136 345 94 S396 113 430 77 S487 90 516 58 S578 78 601 52 S665 49 720 23" className="income-line" />
              <path d="M0 188 C38 178 59 191 86 177 S143 185 172 165 S231 180 258 153 S315 165 345 144 S401 158 430 126 S489 140 516 117 S572 129 601 105 S663 112 720 80" className="expense-line" />
              <circle cx="430" cy="77" r="4" className="chart-point" /><circle cx="430" cy="126" r="4" className="chart-point-expense" />
            </svg>
            <div className="chart-x-labels"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div>
          </div>
        </section>
        <section className="panel spending-panel">
          <div className="panel-heading"><div><h2>Spending breakdown</h2><p>Where your money went</p></div><button className="icon-button more-button" aria-label="More spending options"><MoreHorizontal size={19} /></button></div>
          <div className="spending-total"><strong>$3,246<span>.80</span></strong><span className="change-pill negative"><ArrowDownRight size={12} /> 4.3%</span></div>
          <div className="spending-bars">
            {spending.map(({ name, amount, total, color, icon: Icon }) => (
              <div className="spending-row" key={name}>
                <div className="spending-row-top"><span className={`category-icon ${color}`}><Icon size={15} /></span><span className="spending-name">{name}</span><strong>{money(amount)}</strong></div>
                <div className="progress-track"><span className={`progress-fill ${color}`} style={{ width: `${Math.min(amount / total * 100, 100)}%` }} /></div>
              </div>
            ))}
          </div>
          <button className="text-link" onClick={() => onPage("Budgets")}>View all spending <ArrowRight size={14} /></button>
        </section>
      </div>
      <div className="lower-grid">
        <section className="panel transactions-panel">
          <div className="panel-heading"><div><h2>Recent transactions</h2><p>Your latest money moves</p></div><button className="text-link" onClick={() => onPage("Transactions")}>See all <ArrowRight size={14} /></button></div>
          <TransactionList transactions={transactions.slice(0, 5)} />
        </section>
        <section className="panel goal-panel">
          <div className="panel-heading"><div><h2>On the horizon</h2><p>Your savings, with a purpose</p></div><span className="goal-status"><i /> ON TRACK</span></div>
          <div className="goal-main"><div className="goal-art"><div className="goal-orbit orbit-one" /><div className="goal-orbit orbit-two" /><div className="goal-coin"><Target size={23} /></div><span className="sparkle sparkle-a">✦</span><span className="sparkle sparkle-b">✧</span></div><div><span className="goal-label">TRAVEL FUND</span><strong className="goal-saved">$3,240<span> / $5,000</span></strong></div></div>
          <div className="progress-track goal-progress"><span className="progress-fill gold" style={{ width: "65%" }} /></div>
          <div className="goal-caption"><span>65% of your goal</span><span>Target: {monthOffset(3)}</span></div>
          <button className="text-link" onClick={() => onPage("Goals")}>View savings goals <ArrowRight size={14} /></button>
        </section>
      </div>
      <div className="bottom-note"><ShieldCheck size={14} /><span>Your demo data is stored in this browser</span><span className="note-dot" />No bank connection</div>
    </>
  );
}

function TransactionList({ transactions }: { transactions: Transaction[] }) {
  if (transactions.length === 0) return <div className="empty-state"><Search size={22} /><strong>No transactions found</strong><span>Try another search or add your first transaction.</span></div>;
  return (
    <div className="transaction-list">
      {transactions.map((transaction) => {
        const { icon: Icon, color } = categoryStyles[transaction.category];
        return <div className="transaction-row" key={transaction.id}>
          <span className={`transaction-icon ${color}`}><Icon size={16} /></span>
          <div className="transaction-copy"><strong>{transaction.name}</strong><span>{transaction.detail}</span></div>
          <span className="transaction-date">{transaction.date}</span>
          <strong className={`transaction-amount ${transaction.type}`}>{transaction.type === "income" ? "+" : "−"}{money(transaction.amount)}</strong>
        </div>;
      })}
    </div>
  );
}

function TransactionsPage({ transactions, onAdd }: { transactions: Transaction[]; onAdd: () => void }) {
  const [period, setPeriod] = useState("All time");
  const income = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  return <div className="content-page">
    <div className="page-title-row"><div><div className="date-line">YOUR MONEY, MOVING</div><h1>Transactions</h1><p>Every little detail, all in one place.</p></div><button className="primary-button add-button" onClick={onAdd}><Plus size={17} /> Add transaction</button></div>
    <div className="transaction-summary">
      <div><span>Money in</span><strong className="income">+{money(income)}</strong><small>Across {transactions.filter((t) => t.type === "income").length} deposits</small></div>
      <div><span>Money out</span><strong>{money(expenses)}</strong><small>Across {transactions.filter((t) => t.type === "expense").length} purchases</small></div>
      <div><span>Net cash flow</span><strong className={income >= expenses ? "income" : ""}>{income >= expenses ? "+" : "−"}{money(Math.abs(income - expenses))}</strong><small>For the selected period</small></div>
    </div>
    <section className="panel full-transactions">
      <div className="panel-heading"><div><h2>All activity</h2><p>{transactions.length} transactions found</p></div><select className="select-button select-native" value={period} onChange={(event) => setPeriod(event.target.value)}><option>All time</option><option>This month</option><option>Last 30 days</option></select></div>
      <div className="table-heading"><span>TRANSACTION</span><span>DATE</span><span>AMOUNT</span></div>
      <TransactionList transactions={transactions} />
    </section>
  </div>;
}

function BudgetsPage() {
  const [periodOffset, setPeriodOffset] = useState(0);
  const period = monthOffset(periodOffset);
  return <div className="content-page">
    <div className="page-title-row"><div><div className="date-line">SPEND WITH INTENTION</div><h1>Your budgets</h1><p>A little structure can make room for a lot of joy.</p></div><button className="primary-button add-button"><Plus size={17} /> Create a budget</button></div>
    <div className="budget-overview panel"><div className="budget-overview-copy"><span>MONTHLY SPENDING LIMIT</span><strong>$4,500</strong><p>You’ve spent <b>$3,246.80</b> so far, with plenty of month left.</p></div><div className="budget-ring"><div><strong>72%</strong><span>used</span></div></div><div className="budget-period"><button className="icon-button" aria-label="Previous month" onClick={() => setPeriodOffset(periodOffset - 1)}><ChevronLeft size={18} /></button><strong>{period}</strong><button className="icon-button" aria-label="Next month" onClick={() => setPeriodOffset(periodOffset + 1)}><ChevronRight size={18} /></button></div></div>
    <div className="budget-list">{spending.map(({ name, amount, total, color, icon: Icon }) => <article className="panel budget-item" key={name}><div className="budget-item-heading"><span className={`category-icon ${color}`}><Icon size={17} /></span><div><strong>{name}</strong><small>{name === "Housing" ? "Rent, utilities & home" : name === "Food & drink" ? "Groceries, coffee & dining" : name === "Shopping" ? "Clothing & little treats" : "Transit, rides & fuel"}</small></div><div className="budget-item-amount"><strong>{money(amount)}</strong><span>of {money(total)}</span></div></div><div className="progress-track"><span className={`progress-fill ${color}`} style={{ width: `${Math.min(amount / total * 100, 100)}%` }} /></div><div className="budget-item-foot"><span>{money(total - amount)} remaining</span><button className="text-link">Edit budget <ArrowRight size={13} /></button></div></article>)}</div>
  </div>;
}

function GoalsPage() {
  return <div className="content-page">
    <div className="page-title-row"><div><div className="date-line">LITTLE STEPS, BIG DREAMS</div><h1>Savings goals</h1><p>Give your money somewhere meaningful to go.</p></div><button className="primary-button add-button"><Plus size={17} /> New savings goal</button></div>
    <div className="goal-feature panel"><div className="goal-feature-art"><div className="goal-orbit orbit-one" /><div className="goal-orbit orbit-two" /><div className="goal-coin"><Target size={28} /></div><span className="sparkle sparkle-a">✦</span><span className="sparkle sparkle-b">✧</span></div><div className="goal-feature-copy"><span className="goal-status"><i /> ON TRACK</span><div className="goal-label">YOUR NEXT ADVENTURE</div><h2>Travel fund</h2><p>For the places you’ve been dreaming of. One small contribution at a time.</p><div className="goal-feature-money"><strong>$3,240</strong><span>of $5,000</span></div><div className="progress-track goal-progress"><span className="progress-fill gold" style={{ width: "65%" }} /></div><div className="goal-caption"><span>65% saved</span><span>Target: {new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(new Date(new Date().getFullYear(), new Date().getMonth() + 3, 1))}</span></div><button className="primary-button"><Plus size={16} /> Add to this goal</button></div></div>
    <div className="goal-tips"><span className="tip-icon"><Sparkles size={18} /></span><div><strong>You’re building a beautiful habit.</strong><p>Saving 35% of your income this month is above your 20% target. Keep it up!</p></div><ArrowRight size={17} /></div>
  </div>;
}

function TransactionModal({ onClose, onSave }: { onClose: () => void; onSave: (transaction: Transaction) => void }) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food & drink");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [error, setError] = useState("");
  function save(event: React.FormEvent) {
    event.preventDefault();
    const value = Number(amount);
    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      setError("Add a description and a valid amount greater than zero.");
      return;
    }
    onSave({ id: crypto.randomUUID(), name: name.trim(), detail: `${type === "income" ? "Added manually" : "Personal expense"} · ${category}`, category: type === "income" ? "Income" : category, date: "Just now", amount: value, type });
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><div><span className="modal-overline">KEEP YOUR PICTURE CLEAR</span><h2 id="modal-title">Add a transaction</h2></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
      <form onSubmit={save}>
        <div className="type-toggle"><button type="button" className={type === "expense" ? "selected" : ""} onClick={() => setType("expense")}><ArrowUpRight size={15} /> Expense</button><button type="button" className={type === "income" ? "selected income-selected" : ""} onClick={() => setType("income")}><ArrowDownLeft size={15} /> Income</button></div>
        <label className="field-label" htmlFor="transaction-name">What was it for?</label><input id="transaction-name" className="form-input" placeholder="e.g. Dinner with friends" value={name} onChange={(event) => { setName(event.target.value); setError(""); }} />
        <label className="field-label" htmlFor="transaction-amount">Amount</label><div className="amount-input"><span>$</span><input id="transaction-amount" type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(event) => { setAmount(event.target.value); setError(""); }} /></div>
        <label className="field-label" htmlFor="transaction-category">Category</label><select id="transaction-category" className="form-input category-select" value={category} onChange={(event) => setCategory(event.target.value as Category)}><option>Food & drink</option><option>Housing</option><option>Shopping</option><option>Transport</option><option>Health</option></select>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save transaction <ArrowRight size={15} /></button></div>
      </form>
    </section>
  </div>;
}

export default App;
