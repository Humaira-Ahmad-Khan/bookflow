import React, { useMemo, useState } from "react";

const MODES = {
  customer: {
    badge: "For clients",
    bullets: ["Book in under 60 seconds", "Upcoming reminders", "Reschedule in-app"],
    cta: "Continue as Customer",
    description: "Discover businesses, reserve a slot, and track your bookings in one flow.",
    icon: "C",
    title: "Customer Mode",
  },
  business: {
    badge: "For owners and staff",
    bullets: ["Calendar and staff view", "Service and pricing manager", "Appointment status actions"],
    cta: "Continue as Business",
    description: "Run your booking operations, manage services, and handle appointments quickly.",
    icon: "B",
    title: "Business Mode",
  },
};

function NavIcon({ name, active }) {
  const stroke = active ? "#1d4ed8" : "#64748b";

  if (name === "Home") {
    return (
      <svg fill="none" height="16" viewBox="0 0 24 24" width="16">
        <path d="M3 10.5L12 3l9 7.5" stroke={stroke} strokeLinecap="round" strokeWidth="2" />
        <path d="M6 9.5V20h12V9.5" stroke={stroke} strokeLinecap="round" strokeWidth="2" />
      </svg>
    );
  }

  if (name === "Bookings") {
    return (
      <svg fill="none" height="16" viewBox="0 0 24 24" width="16">
        <rect height="15" rx="2" stroke={stroke} strokeWidth="2" width="18" x="3" y="5" />
        <path d="M8 3v4M16 3v4M3 10h18" stroke={stroke} strokeLinecap="round" strokeWidth="2" />
      </svg>
    );
  }

  return (
    <svg fill="none" height="16" viewBox="0 0 24 24" width="16">
      <circle cx="12" cy="8" r="4" stroke={stroke} strokeWidth="2" />
      <path d="M4 20c1.5-3.3 4.6-5 8-5s6.5 1.7 8 5" stroke={stroke} strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

export default function BookFlowModeSelection() {
  const [selectedMode, setSelectedMode] = useState(null);
  const [activeNav, setActiveNav] = useState("Home");
  const userName = "Ahmad";
  const lastUsedMode = "Customer";

  const active = useMemo(() => {
    if (!selectedMode) {
      return null;
    }
    return MODES[selectedMode];
  }, [selectedMode]);

  const handleSelectMode = (mode) => {
    setSelectedMode(mode);
  };

  const handleContinue = () => {
    if (!selectedMode) {
      return;
    }
    alert(`Opening ${MODES[selectedMode].title}`);
  };

  const handleNavClick = (item) => {
    const routeMap = {
      Home: "/",
      Bookings: "/bookings",
      Profile: "/profile",
    };

    setActiveNav(item);

    const target = routeMap[item];
    if (!target) {
      return;
    }

    if (typeof window !== "undefined") {
      window.location.href = target;
    }
  };

  return (
    <div className="page">
      <div className="backdrop backdrop-a" />
      <div className="backdrop backdrop-b" />

      <main className="shell">
        <header className="topbar">
          <div className="brand">
            <div className="brand-mark">BF</div>
            <div>
              <h1>BookFlow</h1>
              <p>Service booking platform</p>
            </div>
          </div>
          <button className="signout" type="button">
            Sign out
          </button>
        </header>

        <nav className="nav">
          {["Home", "Bookings", "Profile"].map((item) => (
            <button
              key={item}
              className={`nav-item ${activeNav === item ? "nav-item-active" : ""}`}
              onClick={() => handleNavClick(item)}
              type="button"
            >
              <span className="nav-item-icon">
                <NavIcon active={activeNav === item} name={item} />
              </span>
              {item}
            </button>
          ))}
        </nav>

        <section className="content">
          <aside className="hero">
            <p className="eyebrow">Welcome back</p>
            <h2>Hi {userName}, choose your workspace.</h2>
            <p className="subcopy">
              Switch between client booking and business operations. Your last mode was{" "}
              <span className="highlight">{lastUsedMode}</span>.
            </p>

            <div className="stats">
              <article>
                <strong>2.4k</strong>
                <span>Appointments this month</span>
              </article>
              <article>
                <strong>94%</strong>
                <span>On-time confirmations</span>
              </article>
            </div>
          </aside>

          <section className="selector">
            <button
              className={`mode-card ${selectedMode === "customer" ? "mode-card-active" : ""}`}
              onClick={() => handleSelectMode("customer")}
              type="button"
            >
              <div className="mode-head">
                <div className="mode-icon">{MODES.customer.icon}</div>
                <div>
                  <h3>{MODES.customer.title}</h3>
                  <small>{MODES.customer.badge}</small>
                </div>
              </div>
              <p>{MODES.customer.description}</p>
            </button>

            <button
              className={`mode-card ${selectedMode === "business" ? "mode-card-active" : ""}`}
              onClick={() => handleSelectMode("business")}
              type="button"
            >
              <div className="mode-head">
                <div className="mode-icon">{MODES.business.icon}</div>
                <div>
                  <h3>{MODES.business.title}</h3>
                  <small>{MODES.business.badge}</small>
                </div>
              </div>
              <p>{MODES.business.description}</p>
            </button>

            <div className="preview">
              {!active ? (
                <p>Select a mode to view features.</p>
              ) : (
                <>
                  <h4>{active.title}</h4>
                  <ul>
                    {active.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            <button className="continue" disabled={!selectedMode} onClick={handleContinue} type="button">
              {active ? active.cta : "Choose a mode first"}
            </button>
          </section>
        </section>
      </main>

      <style jsx>{`
        .page {
          min-height: 100vh;
          background: #f4f6fb;
          color: #0f172a;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          overflow: hidden;
          position: relative;
          font-family: "Manrope", "Poppins", "Segoe UI", sans-serif;
        }

        .backdrop {
          position: absolute;
          border-radius: 999px;
          filter: blur(70px);
          pointer-events: none;
          opacity: 0.45;
        }

        .backdrop-a {
          width: 460px;
          height: 460px;
          background: #dbeafe;
          left: -160px;
          top: -120px;
        }

        .backdrop-b {
          width: 520px;
          height: 520px;
          background: #e0e7ff;
          right: -220px;
          bottom: -200px;
        }

        .shell {
          width: 100%;
          max-width: 980px;
          background: rgba(255, 255, 255, 0.86);
          backdrop-filter: blur(8px);
          border: 1px solid #e2e8f0;
          border-radius: 28px;
          box-shadow: 0 22px 55px rgba(15, 23, 42, 0.1);
          padding: 24px;
          position: relative;
          z-index: 2;
        }

        .topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid #e5e7eb;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-mark {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          color: #ffffff;
          font-weight: 800;
          font-size: 14px;
          display: grid;
          place-items: center;
          letter-spacing: 0.4px;
        }

        .brand h1 {
          margin: 0;
          font-size: 22px;
          line-height: 1.2;
          font-weight: 800;
          letter-spacing: 0.2px;
        }

        .brand p {
          margin: 2px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .signout {
          border: 1px solid #d1d5db;
          background: #ffffff;
          color: #475569;
          padding: 10px 14px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: 180ms ease;
        }

        .signout:hover {
          border-color: #2563eb;
          color: #1d4ed8;
        }

        .content {
          margin-top: 18px;
          display: grid;
          grid-template-columns: 1.08fr 1fr;
          gap: 20px;
        }

        .nav {
          margin-top: 14px;
          display: flex;
          gap: 8px;
          position: sticky;
          top: 10px;
          z-index: 25;
          padding: 8px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(8px);
        }

        .nav-item {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #e5e7eb;
          background: #ffffff;
          color: #64748b;
          border-radius: 10px;
          padding: 8px 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: 160ms ease;
        }

        .nav-item:hover {
          border-color: #93c5fd;
          color: #1d4ed8;
        }

        .nav-item-active {
          border-color: #2563eb;
          background: #eff6ff;
          color: #1d4ed8;
        }

        .nav-item-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .hero {
          padding: 18px 8px 8px 4px;
        }

        .eyebrow {
          margin: 0;
          color: #2563eb;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.25px;
          text-transform: uppercase;
        }

        .hero h2 {
          margin: 8px 0 0;
          font-size: 34px;
          line-height: 1.15;
          font-weight: 800;
          max-width: 460px;
        }

        .subcopy {
          margin: 12px 0 0;
          color: #475569;
          font-size: 15px;
          line-height: 1.6;
          max-width: 470px;
        }

        .highlight {
          color: #1d4ed8;
          font-weight: 700;
        }

        .stats {
          margin-top: 22px;
          display: grid;
          gap: 10px;
        }

        .stats article {
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #ffffff;
          padding: 12px 14px;
        }

        .stats strong {
          display: block;
          font-size: 20px;
          font-weight: 800;
          color: #0f172a;
        }

        .stats span {
          display: block;
          margin-top: 3px;
          color: #64748b;
          font-size: 13px;
        }

        .selector {
          border: 1px solid #e2e8f0;
          border-radius: 22px;
          background: #ffffff;
          padding: 14px;
        }

        .mode-card {
          width: 100%;
          border: 1px solid #dbe2ee;
          background: #fcfdff;
          border-radius: 16px;
          padding: 14px;
          text-align: left;
          cursor: pointer;
          transition: 180ms ease;
          margin-bottom: 10px;
        }

        .mode-card:hover {
          border-color: #93c5fd;
          transform: translateY(-1px);
        }

        .mode-card-active {
          border-color: #2563eb;
          background: #eff6ff;
          box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
        }

        .mode-head {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .mode-icon {
          width: 34px;
          height: 34px;
          border-radius: 11px;
          background: #dbeafe;
          color: #1d4ed8;
          display: grid;
          place-items: center;
          font-size: 14px;
          font-weight: 800;
        }

        .mode-head h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #111827;
        }

        .mode-head small {
          color: #64748b;
          font-size: 12px;
        }

        .mode-card p {
          margin: 10px 0 0;
          color: #475569;
          font-size: 14px;
          line-height: 1.5;
        }

        .preview {
          margin-top: 8px;
          border: 1px dashed #cbd5e1;
          border-radius: 14px;
          background: #f8fafc;
          padding: 12px;
          min-height: 104px;
        }

        .preview p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
        }

        .preview h4 {
          margin: 0;
          font-size: 14px;
          color: #1d4ed8;
          font-weight: 800;
          letter-spacing: 0.2px;
        }

        .preview ul {
          margin: 8px 0 0;
          padding-left: 16px;
          color: #334155;
          font-size: 13px;
          line-height: 1.6;
        }

        .continue {
          margin-top: 12px;
          width: 100%;
          border: 0;
          border-radius: 14px;
          padding: 13px 14px;
          background: linear-gradient(135deg, #2563eb, #1d4ed8);
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: 160ms ease;
        }

        .continue:hover {
          transform: translateY(-1px);
          box-shadow: 0 12px 24px rgba(37, 99, 235, 0.25);
        }

        .continue:disabled {
          cursor: not-allowed;
          opacity: 0.5;
          box-shadow: none;
          transform: none;
        }

        @media (max-width: 920px) {
          .content {
            grid-template-columns: 1fr;
          }

          .hero h2 {
            font-size: 28px;
          }
        }

        @media (max-width: 560px) {
          .page {
            padding: 14px;
          }

          .shell {
            padding: 16px;
            border-radius: 20px;
          }

          .topbar {
            gap: 12px;
          }

          .hero h2 {
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  );
}
