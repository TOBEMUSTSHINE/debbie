import { FormEvent, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type {
  AnalyticsSummary,
  PortfolioPayload,
  Project,
  SiteSettings,
} from "./shared/types";
import {
  changePassword,
  createProject,
  deleteMediaAsset,
  deleteMessage,
  deleteProject,
  fetchAdminPortfolio,
  fetchAnalytics,
  fetchAuditLog,
  fetchMediaAssets,
  fetchMessages,
  getToken,
  logout,
  markAllMessagesRead,
  markMessageRead,
  me,
  replaceCapabilities,
  replaceExperience,
  replaceLeadership,
  replaceNavigation,
  replaceProofPoints,
  setToken,
  updateProject,
  updateSettings,
  type ContactMessage,
} from "./api";
import { useUploadThing } from "./uploadthing";
import portraitFallback from "./debbie-portrait.jpg";
import "./dashboard.css";

const spring = { type: "spring" as const, bounce: 0.35, duration: 0.85 };
const softSpring = { type: "spring" as const, bounce: 0.28, duration: 0.7 };

const float = (delay: number) => ({
  initial: { opacity: 0, y: 18, scale: 0.96 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { ...spring, delay },
});

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function ordinalDay(day: number) {
  const mod100 = day % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

function toDate(value: string | Date) {
  return value instanceof Date ? value : new Date(value);
}

/** e.g. 5th Dec, 2026 — optional weekday: Saturday, 5th Dec, 2026 */
function formatFriendlyDate(
  value: string | Date,
  opts?: { weekday?: boolean }
) {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return "";
  const core = `${ordinalDay(d.getDate())} ${MONTHS_SHORT[d.getMonth()]}, ${d.getFullYear()}`;
  if (!opts?.weekday) return core;
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long" });
  return `${weekday}, ${core}`;
}

/** e.g. 5th Dec, 2026: 10:06:40 AM */
function formatFriendlyDateTime(value: string | Date) {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return "";
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const time = `${hours}:${minutes}:${seconds} ${period}`;
  return `${formatFriendlyDate(d)}: ${time}`;
}

type Tab =
  | "overview"
  | "messages"
  | "analytics"
  | "site"
  | "projects"
  | "collections"
  | "navigation"
  | "media"
  | "audit";

export function DashboardPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [assets, setAssets] = useState<
    Array<{
      id: string;
      url: string;
      originalName: string;
      mimeType: string;
      size: number;
    }>
  >([]);
  const [audit, setAudit] = useState<
    Array<{
      id: string;
      action: string;
      entity: string;
      entityId?: string;
      createdAt?: string;
    }>
  >([]);
  const [adminName, setAdminName] = useState("Admin");
  const [adminEmail, setAdminEmail] = useState("");
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pwCurrent, setPwCurrent] = useState("");
  const [pwNext, setPwNext] = useState("");
  const [pwConfirm, setPwConfirm] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [showPw, setShowPw] = useState(false);

  async function refresh() {
    const [portfolio, summary, inbox, media, logs, profile] = await Promise.all([
      fetchAdminPortfolio(),
      fetchAnalytics(),
      fetchMessages(),
      fetchMediaAssets().catch(() => ({ assets: [] })),
      fetchAuditLog().catch(() => ({ logs: [] })),
      me().catch(() => null),
    ]);
    setData(portfolio);
    setAnalytics(summary);
    setMessages(inbox.messages);
    setAssets(media.assets);
    setAudit(logs.logs);
    if (profile?.user?.email) setAdminEmail(profile.user.email);
    if (profile?.user?.name) setAdminName(profile.user.name);
    else if (profile?.user?.email) setAdminName(profile.user.email.split("@")[0]);
  }

  useEffect(() => {
    refresh().catch((e: Error) => setError(e.message));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
        setLogoutOpen(false);
        setAccountOpen(false);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function flash(msg: string) {
    setToast(msg);
    setError("");
    window.setTimeout(() => setToast(""), 2800);
  }

  const now = new Date();
  const hour = now.getHours();
  const hello =
    hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
  const todayLabel = formatFriendlyDate(now, { weekday: true });

  const cmdAll: Array<{ label: string; tab: Tab }> = [
    { label: "Overview", tab: "overview" },
    { label: "Messages inbox", tab: "messages" },
    { label: "Analytics", tab: "analytics" },
    { label: "Edit site & SEO", tab: "site" },
    { label: "Projects", tab: "projects" },
    { label: "Collections", tab: "collections" },
    { label: "Navigation", tab: "navigation" },
    { label: "Media library", tab: "media" },
    { label: "Audit log", tab: "audit" },
  ];
  const cmdItems = cmdAll.filter((i) =>
    i.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  async function confirmLogout() {
    try {
      await logout();
    } catch {
      /* ignore */
    }
    setToken(null);
    window.location.href = "/admin/login";
  }

  function goTab(next: Tab) {
    setTab(next);
    setMobileOpen(false);
  }

  const unread = messages.filter((m) => !m.read).length;

  const health = useMemo(() => {
    if (!data) return [];
    const s = data.settings;
    return [
      { ok: Boolean(s.portraitUrl), label: "Portrait image set" },
      { ok: Boolean(s.heroHeadline), label: "Hero headline present" },
      { ok: Boolean(s.seoTitle && s.seoDescription), label: "SEO title + description" },
      { ok: data.projects.length > 0, label: "At least one project" },
      { ok: data.navigation.length > 0, label: "Navigation links configured" },
      { ok: Boolean(s.whatsapp || s.email), label: "Contact channel ready" },
    ];
  }, [data]);

  if (!data || !analytics) {
    return (
      <div className="dash" style={{ placeItems: "center", display: "grid" }}>
        {error || "Loading dashboard…"}
      </div>
    );
  }

  const titles: Record<Tab, string> = {
    overview: "Dashboard",
    messages: "Messages",
    analytics: "Analytics",
    site: "Site content",
    projects: "Projects",
    collections: "Collections",
    navigation: "Navigation",
    media: "Media library",
    audit: "Activity log",
  };

  type DashNavItem = {
    id: Tab;
    label: string;
    icon: IconName;
    badge?: number;
  };
  const mainNav: DashNavItem[] = [
    { id: "overview", label: "Dashboard", icon: "grid" },
    { id: "messages", label: "Messages", icon: "mail", badge: unread || undefined },
    { id: "analytics", label: "Analytics", icon: "chart" },
  ];
  const contentNav: DashNavItem[] = [
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "site", label: "Site & SEO", icon: "edit" },
    { id: "collections", label: "Collections", icon: "layers" },
    { id: "navigation", label: "Navigation", icon: "menu" },
    { id: "media", label: "Media", icon: "image" },
  ];
  const systemNav: DashNavItem[] = [
    { id: "audit", label: "Activity", icon: "clock" },
  ];

  const allNav: DashNavItem[] = [...mainNav, ...contentNav, ...systemNav];

  const bottomNav = allNav.filter((item) =>
    ["overview", "messages", "analytics", "projects"].includes(item.id)
  );
  const moreActive = !bottomNav.some((item) => item.id === tab);

  return (
    <div className={`dash${mobileOpen ? " mobile-open" : ""}`}>
      {mobileOpen && (
        <button
          type="button"
          className="dash-mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <header className={`dash-navbar${collapsed ? " is-collapsed" : ""}`}>
        <a className="dash-brand-lockup" href="/admin/dashboard">
          <span className="dash-logo">D</span>
          <div className="dash-brand-text">
            <strong>Debbie</strong>
            <span>CMS</span>
          </div>
        </a>

        <nav className="dash-nav dash-desktop-nav" aria-label="Dashboard sections">
          {allNav.map((item) => (
            <NavBtn
              key={item.id}
              id={item.id}
              tab={tab}
              setTab={goTab}
              label={item.label}
              icon={item.icon}
              badge={item.badge}
              compact={collapsed}
            />
          ))}
        </nav>

        <div className="dash-nav-actions">
          <motion.button
            type="button"
            className="dash-collapse dash-desktop-only"
            onClick={() => setCollapsed((v) => !v)}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            title={collapsed ? "Show labels" : "Icons only"}
          >
            <Icon name="chevron" />
          </motion.button>
          <motion.button
            type="button"
            className="dash-icon dash-desktop-only"
            onClick={() => setCmdOpen(true)}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Search"
          >
            <Icon name="search" />
          </motion.button>
          <motion.button
            type="button"
            className="dash-btn dash-new-project"
            onClick={() => goTab("projects")}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
          >
            <span className="dash-desktop-only">+ New project</span>
            <span className="dash-mobile-only">+ New</span>
          </motion.button>
          <motion.button
            type="button"
            className="dash-icon dash-desktop-only"
            onClick={() => goTab("messages")}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Messages"
          >
            <Icon name="bell" />
          </motion.button>
          <button
            type="button"
            className="dash-avatar-btn"
            onClick={() => setAccountOpen(true)}
            title="Account"
            aria-label="Open account settings"
          >
            <img
              src={data.settings.portraitUrl || portraitFallback}
              alt=""
            />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className="dash-mobile-drawer"
            aria-label="All dashboard sections"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={softSpring}
          >
            <div className="dash-mobile-drawer-head">
              <strong>Navigate</strong>
              <button
                type="button"
                className="dash-icon"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <Icon name="chevron" />
              </button>
            </div>
            <div className="dash-mobile-drawer-grid">
              {allNav.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`dash-mobile-link${tab === item.id ? " active" : ""}`}
                  onClick={() => goTab(item.id)}
                >
                  <span className="ico">
                    <Icon name={item.icon} />
                  </span>
                  <span className="label">{item.label}</span>
                  {item.badge ? (
                    <span className="count">{item.badge}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <nav className="dash-bottom-nav" aria-label="Primary sections">
        {bottomNav.map((item) => {
          const active = !mobileOpen && tab === item.id;
          const short =
            item.id === "overview"
              ? "Home"
              : item.id === "messages"
                ? "Inbox"
                : item.id === "analytics"
                  ? "Stats"
                  : item.id === "projects"
                    ? "Projects"
                    : item.label;
          return (
            <button
              key={item.id}
              type="button"
              className={`dash-bottom-item${active ? " active" : ""}`}
              onClick={() => goTab(item.id)}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <span className="ico">
                <Icon name={item.icon} />
                {"badge" in item && item.badge ? (
                  <span className="dot" aria-hidden />
                ) : null}
              </span>
              <span className="label">{short}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={`dash-bottom-item${moreActive || mobileOpen ? " active" : ""}`}
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="More sections"
          aria-expanded={mobileOpen}
        >
          <span className="ico">
            <Icon name="menu" />
          </span>
          <span className="label">More</span>
        </button>
      </nav>

      <div className="dash-main">
          <div className="dash-topbar">
            <div className="dash-greeting-wrap">
              <p className="dash-greeting">
                {tab === "overview" ? (
                  <>
                    {hello}, {titleCaseName(adminName)}
                  </>
                ) : (
                  titles[tab]
                )}
              </p>
              <p className="dash-date">{todayLabel}</p>
            </div>
          </div>

          <div className="dash-body">
            {toast && <div className="dash-flash ok">{toast}</div>}
            {error && <div className="dash-flash err">{error}</div>}

            <div className="dash-shell">
              <div className="dash-maincol">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={tab}
                    className="dash-stack"
                    initial={{ opacity: 0, y: 16, scale: 0.985 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.99 }}
                    transition={softSpring}
                  >
                    {tab === "overview" && (
                      <Overview
                        data={data}
                        analytics={analytics}
                        messages={messages}
                        health={health}
                        adminName={adminName}
                        onOpenMessages={() => goTab("messages")}
                        onOpenProjects={() => goTab("projects")}
                        onOpenMedia={() => goTab("media")}
                        onOpenSite={() => goTab("site")}
                      />
                    )}

                    {tab === "messages" && (
                      <MessagesPanel
                        messages={messages}
                        onRefresh={async () => {
                          await refresh();
                          flash("Inbox updated");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "analytics" && (
                      <AnalyticsPanel analytics={analytics} />
                    )}

                    {tab === "site" && (
                      <SiteEditor
                        settings={data.settings}
                        onSave={async (payload) => {
                          await updateSettings(payload);
                          await refresh();
                          flash("Site content saved — live on the public page");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "projects" && (
                      <ProjectsPanel
                        projects={data.projects}
                        onChange={async () => {
                          await refresh();
                          flash("Projects updated");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "collections" && (
                      <CollectionsPanel
                        data={data}
                        onSaved={async () => {
                          await refresh();
                          flash("Collection saved");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "navigation" && (
                      <NavigationPanel
                        items={data.navigation}
                        onSaved={async () => {
                          await refresh();
                          flash("Navigation updated");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "media" && (
                      <MediaPanel
                        assets={assets}
                        onChange={async () => {
                          await refresh();
                          flash("Media library refreshed");
                        }}
                        onError={setError}
                      />
                    )}

                    {tab === "audit" && <AuditPanel logs={audit} />}
                  </motion.div>
                </AnimatePresence>
              </div>

            </div>
          </div>
        </div>

      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            className="dash-cmd"
            onClick={() => setCmdOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="dash-cmd-panel"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={spring}
            >
              <input
                autoFocus
                placeholder="Jump to…"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
              />
              <div className="dash-cmd-list">
                {cmdItems.map((item) => (
                  <button
                    key={item.tab}
                    type="button"
                    onClick={() => {
                      goTab(item.tab);
                      setCmdOpen(false);
                      setCmdQuery("");
                    }}
                  >
                    {item.label}
                  </button>
                ))}
                {!cmdItems.length && (
                  <button type="button" disabled>
                    No matches
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {accountOpen && (
          <motion.div
            className="dash-confirm"
            onClick={() => setAccountOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="dash-confirm-panel dash-account-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dash-account-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 28, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={spring}
            >
              <button
                type="button"
                className="dash-confirm-close"
                onClick={() => setAccountOpen(false)}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              <div className="dash-confirm-visual">
                <img
                  src={data.settings.portraitUrl || portraitFallback}
                  alt=""
                  className="dash-confirm-avatar"
                />
              </div>

              <h3 id="dash-account-title">{titleCaseName(adminName)}</h3>
              <p className="dash-account-email">
                {adminEmail || "Admin account"}
              </p>

              <form
                className="dash-account-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  setPwError("");
                  if (pwNext.length < 8) {
                    setPwError("New password must be at least 8 characters");
                    return;
                  }
                  if (pwNext !== pwConfirm) {
                    setPwError("New passwords do not match");
                    return;
                  }
                  setPwSaving(true);
                  try {
                    await changePassword(pwCurrent, pwNext);
                    setPwCurrent("");
                    setPwNext("");
                    setPwConfirm("");
                    setAccountOpen(false);
                    flash("Password updated");
                  } catch (err) {
                    setPwError(
                      err instanceof Error ? err.message : "Could not update password"
                    );
                  } finally {
                    setPwSaving(false);
                  }
                }}
              >
                <div className="dash-account-section-label">
                  <span>Update password</span>
                  <button
                    type="button"
                    className="dash-account-toggle-pw"
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? "Hide" : "Show"}
                  </button>
                </div>
                <label className="dash-field">
                  <span>Current password</span>
                  <input
                    type={showPw ? "text" : "password"}
                    value={pwCurrent}
                    onChange={(e) => setPwCurrent(e.target.value)}
                    autoComplete="current-password"
                    required
                    minLength={8}
                    placeholder="••••••••"
                  />
                </label>
                <label className="dash-field">
                  <span>New password</span>
                  <input
                    type={showPw ? "text" : "password"}
                    value={pwNext}
                    onChange={(e) => setPwNext(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                  />
                </label>
                <label className="dash-field">
                  <span>Confirm new password</span>
                  <input
                    type={showPw ? "text" : "password"}
                    value={pwConfirm}
                    onChange={(e) => setPwConfirm(e.target.value)}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    placeholder="Repeat new password"
                  />
                </label>
                {pwError && <p className="dash-account-error">{pwError}</p>}
                <motion.button
                  type="submit"
                  className="dash-btn"
                  disabled={pwSaving}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {pwSaving ? "Updating…" : "Update password"}
                </motion.button>
              </form>

              <div className="dash-account-divider" />

              <motion.button
                type="button"
                className="dash-btn ghost dash-account-logout"
                onClick={() => {
                  setAccountOpen(false);
                  setLogoutOpen(true);
                }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
              >
                <Icon name="logout" />
                Log out
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {logoutOpen && (
          <motion.div
            className="dash-confirm"
            onClick={() => setLogoutOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="dash-confirm-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="dash-logout-title"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 28, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={spring}
            >
              <button
                type="button"
                className="dash-confirm-close"
                onClick={() => setLogoutOpen(false)}
                aria-label="Close"
              >
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              <div className="dash-confirm-visual">
                <img
                  src={data.settings.portraitUrl || portraitFallback}
                  alt=""
                  className="dash-confirm-avatar"
                />
                <span className="dash-confirm-badge" aria-hidden>
                  <Icon name="logout" />
                </span>
              </div>

              <h3 id="dash-logout-title">Log out of Debbie CMS?</h3>
              <p>
                You&apos;re signed in as{" "}
                <strong>{titleCaseName(adminName)}</strong>. You&apos;ll need to
                sign in again to manage content, messages, and analytics.
              </p>

              <div className="dash-confirm-actions">
                <motion.button
                  type="button"
                  className="dash-btn ghost"
                  onClick={() => setLogoutOpen(false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  Stay signed in
                </motion.button>
                <motion.button
                  type="button"
                  className="dash-btn dash-confirm-logout"
                  onClick={confirmLogout}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                >
                  <Icon name="logout" />
                  Log out
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type IconName =
  | "grid"
  | "mail"
  | "chart"
  | "folder"
  | "edit"
  | "layers"
  | "menu"
  | "image"
  | "clock"
  | "search"
  | "bell"
  | "external"
  | "user"
  | "globe"
  | "chevron"
  | "logout";

function Icon({ name }: { name: IconName }) {
  switch (name) {
    case "grid":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "mail":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 7 9-7" />
        </svg>
      );
    case "chart":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M8 15v-4" />
          <path d="M12 15V8" />
          <path d="M16 15v-6" />
        </svg>
      );
    case "folder":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
        </svg>
      );
    case "edit":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
        </svg>
      );
    case "layers":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 12l9 5 9-5" />
          <path d="M3 16l9 5 9-5" />
        </svg>
      );
    case "menu":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </svg>
      );
    case "image":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.5" />
          <path d="M21 16l-5-5-8 8" />
        </svg>
      );
    case "clock":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v5l3 2" />
        </svg>
      );
    case "search":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="11" cy="11" r="6" />
          <path d="M16 16l4 4" />
        </svg>
      );
    case "bell":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M6 9a6 6 0 0 1 12 0c0 7 3 7 3 7H3s3 0 3-7" />
          <path d="M10 18a2 2 0 0 0 4 0" />
        </svg>
      );
    case "external":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M14 5h5v5" />
          <path d="M10 14L19 5" />
          <path d="M19 14v5H5V5h5" />
        </svg>
      );
    case "user":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 19a7 7 0 0 1 14 0" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <circle cx="12" cy="12" r="8" />
          <path d="M4 12h16" />
          <path d="M12 4a12 12 0 0 1 0 16" />
          <path d="M12 4a12 12 0 0 0 0 16" />
        </svg>
      );
    case "chevron":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M14 6l-6 6 6 6" />
        </svg>
      );
    case "logout":
      return (
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M10 7V5a2 2 0 0 1 2-2h7v18h-7a2 2 0 0 1-2-2v-2" />
          <path d="M15 12H3" />
          <path d="M7 8l-4 4 4 4" />
        </svg>
      );
  }
}

function NavBtn({
  id,
  tab,
  setTab,
  label,
  icon,
  badge,
  compact,
}: {
  id: Tab;
  tab: Tab;
  setTab: (t: Tab) => void;
  label: string;
  icon: IconName;
  badge?: number;
  compact?: boolean;
}) {
  return (
    <motion.button
      type="button"
      className={`dash-pill-btn${tab === id ? " active" : ""}${compact ? " compact" : ""}`}
      onClick={() => setTab(id)}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      transition={softSpring}
      title={label}
    >
      <Icon name={icon} />
      {!compact && <span className="label">{label}</span>}
      {badge ? <span className="count">{badge}</span> : null}
    </motion.button>
  );
}

function Overview({
  data,
  analytics,
  messages,
  health,
  adminName,
  onOpenMessages,
  onOpenProjects,
  onOpenMedia,
  onOpenSite,
}: {
  data: PortfolioPayload;
  analytics: AnalyticsSummary;
  messages: ContactMessage[];
  health: Array<{ ok: boolean; label: string }>;
  adminName: string;
  onOpenMessages: () => void;
  onOpenProjects: () => void;
  onOpenMedia: () => void;
  onOpenSite: () => void;
}) {
  const unread = messages.filter((m) => !m.read).length;
  const issues = health.filter((h) => !h.ok).length;
  const published = data.projects.filter((p) => p.status === "published").length;
  const readiness =
    health.length === 0
      ? 100
      : Math.round(((health.length - issues) / health.length) * 100);
  const nextFocus = unread
    ? {
        title: "Reply to new enquiries",
        body: `${unread} message${unread === 1 ? "" : "s"} waiting in your inbox.`,
        action: onOpenMessages,
        cta: "Open inbox",
      }
    : issues
      ? {
          title: "Finish missing site details",
          body: `${issues} checklist item${issues === 1 ? "" : "s"} still need attention.`,
          action: onOpenSite,
          cta: "Review site",
        }
      : {
          title: "Your site looks ready",
          body: "Keep publishing work and checking traffic as visitors arrive.",
          action: onOpenProjects,
          cta: "View projects",
        };

  return (
    <div className="hl-board">
      <div className="hl-col">
        <motion.div className="dash-card" {...float(0.05)}>
          <div className="hl-hero-metric">
            <div>
              <div className="num">
                {analytics.totalPageViews.toLocaleString()}
              </div>
              <div className="label">Total page views</div>
            </div>
            <span className={`hl-delta${unread ? " warn" : ""}`}>
              {unread ? `${unread} unread` : `${analytics.uniqueVisitors} visitors`}
            </span>
          </div>
          <div className="dash-chart" style={{ height: 120, minHeight: 120, marginTop: "1rem" }}>
            <DotChart points={analytics.viewsByDay || []} />
          </div>
          {!hasChartData(analytics.viewsByDay || []) && (
            <p className="dash-empty" style={{ marginTop: "0.55rem" }}>
              Preview activity — browse the live site to collect real traffic.
            </p>
          )}
        </motion.div>

        <motion.div className="hl-stat-row" {...float(0.1)}>
          <div className="hl-stat">
            <span className="ico">
              <Icon name="user" />
            </span>
            <div className="meta">
              <div className="k">Visitors</div>
              <div className="v">{analytics.uniqueVisitors}</div>
            </div>
          </div>
          <div className="hl-stat">
            <span className="ico">
              <Icon name="folder" />
            </span>
            <div className="meta">
              <div className="k">Projects</div>
              <div className="v">{published}</div>
            </div>
          </div>
          <div className="hl-stat">
            <span className="ico">
              <Icon name="mail" />
            </span>
            <div className="meta">
              <div className="k">Inbox</div>
              <div className="v">{unread}</div>
            </div>
          </div>
        </motion.div>

        <motion.div className="dash-card" {...float(0.15)}>
          <div className="dash-card-head">
            <h3>Recent projects</h3>
            <button type="button" className="dash-btn ghost" onClick={onOpenProjects}>
              Manage
            </button>
          </div>
          <div className="dash-list">
            {data.projects.slice(0, 4).map((p) => (
              <div className="dash-row" key={p.id}>
                <div className="meta">
                  <strong>{p.title}</strong>
                  <span>{p.organization || "Personal project"}</span>
                </div>
                <span
                  className={`dash-status ${p.status === "published" ? "done" : "wait"}`}
                >
                  {p.status === "published" ? "Live" : "Draft"}
                </span>
              </div>
            ))}
            {!data.projects.length && (
              <p className="dash-empty">No projects yet — add your first case study.</p>
            )}
          </div>
        </motion.div>
      </div>

      <div className="hl-col">
        <motion.div className="dash-card" {...float(0.08)}>
          <div className="dash-card-head">
            <h3>Today</h3>
            <span className="dash-status new">{readiness}% ready</span>
          </div>
          <strong style={{ fontSize: "1.05rem", display: "block" }}>
            {nextFocus.title}
          </strong>
          <p className="dash-empty" style={{ margin: "0.4rem 0 0.9rem" }}>
            {nextFocus.body}
          </p>
          <button type="button" className="dash-btn" onClick={nextFocus.action}>
            {nextFocus.cta}
          </button>
        </motion.div>

        <motion.div className="dash-card" {...float(0.12)}>
          <div className="dash-card-head">
            <h3>Site checklist</h3>
          </div>
          <ul className="dash-health">
            {health.map((h) => (
              <li key={h.label} className={h.ok ? "ok" : "bad"}>
                <span>{h.ok ? "●" : "○"}</span>
                {h.label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div className="dash-card" {...float(0.16)}>
          <div className="hl-coach">
            <img
              src={data.settings.portraitUrl || portraitFallback}
              alt=""
            />
            <div>
              <strong>
                {data.settings.siteName || titleCaseName(adminName)}
              </strong>
              <span>
                {data.settings.professionalTitle || "Portfolio profile"}
              </span>
            </div>
          </div>
          <div className="dash-actions" style={{ marginTop: "0.9rem" }}>
            <button type="button" className="dash-btn" onClick={onOpenSite}>
              Edit site
            </button>
            <button type="button" className="dash-btn ghost" onClick={onOpenMedia}>
              Media
            </button>
            <a className="dash-btn ghost" href="/" target="_blank" rel="noreferrer">
              Visit live
            </a>
          </div>
        </motion.div>

        <motion.div className="dash-card" {...float(0.2)}>
          <div className="dash-card-head">
            <h3>Inbox</h3>
            <button type="button" className="dash-btn ghost" onClick={onOpenMessages}>
              Open
            </button>
          </div>
          <div className="dash-list">
            {messages.slice(0, 3).map((m) => (
              <div className="dash-row" key={m.id}>
                <div className="meta">
                  <strong>{m.name}</strong>
                  <span>{m.message}</span>
                </div>
                <span className={`dash-status ${m.read ? "done" : "new"}`}>
                  {m.read ? "Read" : "New"}
                </span>
              </div>
            ))}
            {!messages.length && (
              <p className="dash-empty">No enquiries yet.</p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function titleCaseName(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) =>
      part
        .split("-")
        .map((chunk) =>
          chunk
            ? chunk.charAt(0).toUpperCase() + chunk.slice(1).toLowerCase()
            : chunk
        )
        .join("-")
    )
    .join(" ");
}

function hasChartData(points: Array<{ date: string; count: number }>) {
  return points.some((p) => Number(p.count) > 0);
}

function fallbackPoints(days = 14) {
  const out: Array<{ date: string; count: number }> = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const t = days - 1 - i;
    const wave = Math.round(
      42 +
        Math.sin(t / 1.7) * 28 +
        Math.cos(t / 3.1) * 14 +
        (t % 5) * 2
    );
    out.push({
      date: d.toISOString().slice(0, 10),
      count: Math.max(8, Math.min(96, wave)),
    });
  }
  return out;
}

function fillDays(
  points: Array<{ date: string; count: number }>,
  days = 14
) {
  const map = new Map(points.map((p) => [p.date.slice(0, 10), Number(p.count) || 0]));
  const out: Array<{ date: string; count: number }> = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ date: key, count: map.get(key) ?? 0 });
  }
  return out;
}

function DotChart({ points }: { points: Array<{ date: string; count: number }> }) {
  const filled = fillDays(points, 14);
  const empty = !hasChartData(filled);
  const series = empty ? fallbackPoints(14) : filled;
  const max = Math.max(1, ...series.map((p) => p.count));
  const gap = 4;
  const barW = Math.max(8, Math.floor((320 - 16 - gap * (series.length - 1)) / series.length));
  return (
    <svg viewBox="0 0 320 88" preserveAspectRatio="xMidYMid meet" aria-hidden>
      {series.map((p, i) => {
        const h = Math.max(8, (p.count / max) * 64);
        const x = 8 + i * (barW + gap);
        return (
          <rect
            key={p.date}
            x={x}
            y={78 - h}
            width={barW}
            height={h}
            rx={4}
            fill={
              empty
                ? i === series.length - 1
                  ? "#8b5e3c"
                  : "#d9cfc4"
                : i === series.length - 1
                  ? "#121212"
                  : "#cfcfcf"
            }
          />
        );
      })}
    </svg>
  );
}

function rollingAverage(
  points: Array<{ date: string; count: number }>,
  window = 3
) {
  return points.map((p, i) => {
    const from = Math.max(0, i - window + 1);
    const slice = points.slice(from, i + 1);
    const avg = slice.reduce((sum, row) => sum + row.count, 0) / slice.length;
    return { date: p.date, count: Math.round(avg * 10) / 10 };
  });
}

function toChartPoints(
  series: Array<{ date: string; count: number }>,
  w: number,
  h: number,
  pad: { l: number; r: number; t: number; b: number },
  max: number
) {
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;
  return series.map((p, i) => {
    const x =
      pad.l +
      (series.length <= 1 ? innerW / 2 : (i / (series.length - 1)) * innerW);
    const y = pad.t + innerH - (p.count / max) * innerH;
    return { x, y, ...p };
  });
}

/** Catmull-Rom → cubic Bezier for a smooth “soft UI” curve */
function smoothPath(points: Array<{ x: number; y: number }>) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function areaFromPath(
  path: string,
  points: Array<{ x: number; y: number }>,
  baselineY: number
) {
  if (!path || !points.length) return "";
  const first = points[0];
  const last = points[points.length - 1];
  return `${path} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

function shortDayLabel(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function ActivityChart({ points }: { points: Array<{ date: string; count: number }> }) {
  const [showViews, setShowViews] = useState(true);
  const [showAvg, setShowAvg] = useState(true);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const w = narrow ? 360 : 720;
  const h = narrow ? 220 : 300;
  const pad = narrow
    ? { l: 32, r: 10, t: 14, b: 28 }
    : { l: 44, r: 18, t: 22, b: 36 };
  const filled = fillDays(points, 14);
  const empty = !hasChartData(filled);
  const views = empty ? fallbackPoints(14) : filled;
  const avg = rollingAverage(views, 3);
  const maxRaw = Math.max(
    1,
    ...views.map((p) => p.count),
    ...avg.map((p) => p.count)
  );
  const max = Math.ceil(maxRaw / 4) * 4 || 4;
  const ticks = narrow
    ? [0, 0.5, 1].map((t) => Math.round(max * t))
    : [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(max * t));
  const viewPts = toChartPoints(views, w, h, pad, max);
  const avgPts = toChartPoints(avg, w, h, pad, max);
  const viewsPath = smoothPath(viewPts);
  const avgPath = smoothPath(avgPts);
  const baseline = h - pad.b;
  const viewsArea = areaFromPath(viewsPath, viewPts, baseline);
  const avgArea = areaFromPath(avgPath, avgPts, baseline);
  const labelEvery = Math.max(1, Math.ceil(views.length / (narrow ? 4 : 6)));

  return (
    <div className={`dash-soft-chart${empty ? " is-empty" : ""}`}>
      <div className="dash-soft-chart-legend" role="group" aria-label="Chart series">
        <button
          type="button"
          className={`dash-legend-pill ink${showViews ? " active" : ""}`}
          onClick={() => setShowViews((v) => !v)}
          aria-pressed={showViews}
        >
          <i />
          Views
        </button>
        <button
          type="button"
          className={`dash-legend-pill brown${showAvg ? " active" : ""}`}
          onClick={() => setShowAvg((v) => !v)}
          aria-pressed={showAvg}
        >
          <i />
          3-day avg
        </button>
      </div>

      <div className="dash-chart dash-soft-chart-plot">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="xMidYMid meet"
          aria-label={empty ? "Sample traffic preview" : "Views by day"}
        >
          <defs>
            <linearGradient id="dashViewsFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#121212" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#121212" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#121212" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dashAvgFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b5e3c" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#8b5e3c" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#8b5e3c" stopOpacity="0" />
            </linearGradient>
            <filter id="dashLineShadow" x="-8%" y="-8%" width="116%" height="120%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#121212" floodOpacity="0.1" />
            </filter>
          </defs>

          {ticks.map((tick) => {
            const y = pad.t + (1 - tick / max) * (h - pad.t - pad.b);
            return (
              <g key={`tick-${tick}`}>
                <line
                  x1={pad.l}
                  x2={w - pad.r}
                  y1={y}
                  y2={y}
                  stroke="rgba(0,0,0,0.07)"
                  strokeWidth="1"
                />
                <text
                  x={pad.l - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="dash-chart-axis"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {showAvg && avgArea && (
            <path d={avgArea} fill="url(#dashAvgFill)" />
          )}
          {showViews && viewsArea && (
            <path d={viewsArea} fill="url(#dashViewsFill)" />
          )}

          {showAvg && (
            <path
              d={avgPath}
              fill="none"
              stroke="#8b5e3c"
              strokeWidth={narrow ? 2 : 2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={empty ? "6 7" : undefined}
              filter="url(#dashLineShadow)"
            />
          )}
          {showViews && (
            <path
              d={viewsPath}
              fill="none"
              stroke="#121212"
              strokeWidth={narrow ? 2.5 : 3.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={empty ? "7 8" : undefined}
              filter="url(#dashLineShadow)"
            />
          )}

          {showAvg &&
            avgPts.map((p, i) =>
              !narrow || i % 2 === 0 || i === avgPts.length - 1 ? (
                <circle
                  key={`avg-${p.date}`}
                  cx={p.x}
                  cy={p.y}
                  r={narrow ? 2.5 : 3.5}
                  fill="#fff"
                  stroke="#8b5e3c"
                  strokeWidth="2"
                />
              ) : null
            )}
          {showViews &&
            viewPts.map((p, i) =>
              !narrow || i % 2 === 0 || i === viewPts.length - 1 ? (
                <circle
                  key={`view-${p.date}`}
                  cx={p.x}
                  cy={p.y}
                  r={narrow ? 3 : 4}
                  fill="#121212"
                  stroke="#fff"
                  strokeWidth="2"
                />
              ) : null
            )}

          {viewPts.map((p, i) =>
            i % labelEvery === 0 || i === viewPts.length - 1 ? (
              <text
                key={`label-${p.date}`}
                x={p.x}
                y={h - 8}
                textAnchor="middle"
                className="dash-chart-axis"
              >
                {narrow
                  ? new Date(`${p.date}T12:00:00`).getDate()
                  : shortDayLabel(p.date)}
              </text>
            ) : null
          )}
        </svg>
      </div>

      {empty && (
        <p className="dash-empty" style={{ marginTop: "0.45rem" }}>
          Preview chart — visit the live site to start collecting real traffic.
        </p>
      )}
    </div>
  );
}

function MessagesPanel({
  messages,
  onRefresh,
  onError,
}: {
  messages: ContactMessage[];
  onRefresh: () => Promise<void>;
  onError: (m: string) => void;
}) {
  return (
    <div className="dash-card" style={{ display: "grid", gap: "0.85rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
        <h2 style={{ margin: 0 }}>Contact inbox</h2>
        <button
          type="button"
          className="dash-btn ghost"
          onClick={async () => {
            try {
              await markAllMessagesRead();
              await onRefresh();
            } catch (e) {
              onError(e instanceof Error ? e.message : "Failed");
            }
          }}
        >
          Mark all read
        </button>
      </div>
      {messages.map((m) => (
        <article key={m.id} className={`dash-msg ${m.read ? "" : "unread"}`}>
          <div className="dash-msg-top">
            <div>
              <strong>{m.name}</strong>
              <div style={{ fontSize: "0.78rem", color: "#636363" }}>
                <a href={`mailto:${m.email}`}>{m.email}</a> ·{" "}
                {formatFriendlyDateTime(m.createdAt)}
              </div>
            </div>
            <span className={`dash-status ${m.read ? "done" : "new"}`}>
              {m.read ? "Read" : "New"}
            </span>
          </div>
          <p>{m.message}</p>
          <div className="dash-actions" style={{ marginTop: "0.75rem" }}>
            <a className="dash-btn" href={`mailto:${m.email}?subject=Re:%20your%20enquiry`}>
              Reply email
            </a>
            {!m.read && (
              <button
                type="button"
                className="dash-btn ghost"
                onClick={async () => {
                  await markMessageRead(m.id);
                  await onRefresh();
                }}
              >
                Mark read
              </button>
            )}
            <button
              type="button"
              className="dash-btn warn"
              onClick={async () => {
                await deleteMessage(m.id);
                await onRefresh();
              }}
            >
              Delete
            </button>
          </div>
        </article>
      ))}
      {!messages.length && <p className="dash-empty">No enquiries yet.</p>}
    </div>
  );
}

function AnalyticsPanel({ analytics }: { analytics: AnalyticsSummary }) {
  const pageSize = 8;
  const events = analytics.recentEvents || [];
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(events.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const slice = events.slice(
    safePage * pageSize,
    safePage * pageSize + pageSize
  );

  return (
    <div className="dash-analytics">
      <div className="dash-metrics">
        <div className="dash-metric accent">
          <div className="label">Views</div>
          <div className="value">{analytics.totalPageViews}</div>
        </div>
        <div className="dash-metric">
          <div className="label">Visitors</div>
          <div className="value">{analytics.uniqueVisitors}</div>
        </div>
        <div className="dash-metric">
          <div className="label">Project opens</div>
          <div className="value">{analytics.projectOpens}</div>
        </div>
        <div className="dash-metric">
          <div className="label">CV downloads</div>
          <div className="value">{analytics.cvDownloads}</div>
        </div>
      </div>
      <div className="dash-card dash-chart-card">
        <div className="dash-card-head dash-chart-head">
          <h3 style={{ margin: 0 }}>Views by day</h3>
          <span className="dash-range-pill">
            <Icon name="clock" />
            Last 14 days
          </span>
        </div>
        <ActivityChart points={analytics.viewsByDay || []} />
      </div>
      <div className="dash-card">
        <h3>Top pages</h3>
        <div className="dash-list">
          {(analytics.topPages || []).map((p) => (
            <div className="dash-row" key={p.path}>
              <div className="meta">
                <strong className="dash-path">{p.path}</strong>
                <span>{p.count} views</span>
              </div>
            </div>
          ))}
          {!analytics.topPages?.length && (
            <p className="dash-empty">No page data yet.</p>
          )}
        </div>
      </div>
      <div className="dash-card">
        <div className="dash-card-head">
          <h3 style={{ margin: 0 }}>Recent visitor events</h3>
          {events.length > 0 && (
            <span className="dash-empty" style={{ margin: 0 }}>
              {events.length} total
            </span>
          )}
        </div>
        <div className="dash-list">
          {slice.map((e) => (
            <div className="dash-row" key={e.id}>
              <div className="meta">
                <strong>{e.eventType.replace(/_/g, " ")}</strong>
                <span className="dash-path">
                  {e.path || "—"} ·{" "}
                  {e.createdAt ? formatFriendlyDateTime(e.createdAt) : ""}
                </span>
              </div>
            </div>
          ))}
          {!events.length && (
            <p className="dash-empty">No visitor events yet.</p>
          )}
        </div>
        {events.length > pageSize && (
          <div className="dash-pager">
            <span>
              Page {safePage + 1} of {totalPages}
            </span>
            <div className="dash-actions">
              <button
                type="button"
                className="dash-btn ghost"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="dash-btn ghost"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function newLocalId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function humanAction(action: string, entity: string) {
  const a = action.replace(/_/g, " ");
  const e = entity.replace(/_/g, " ");
  return `${a} · ${e}`;
}

function SiteEditor({
  settings,
  onSave,
  onError,
}: {
  settings: SiteSettings;
  onSave: (p: Partial<SiteSettings>) => Promise<void>;
  onError: (m: string) => void;
}) {
  const [section, setSection] = useState<"brand" | "hero" | "contact" | "seo">(
    "brand"
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string | null> = {};
    for (const [k, v] of fd.entries()) {
      const val = String(v);
      payload[k] = val === "" ? null : val;
    }
    try {
      await onSave(payload as Partial<SiteSettings>);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Save failed");
    }
  }

  const groups: Record<
    typeof section,
    Array<[string, string, "text" | "textarea" | "url"]>
  > = {
    brand: [
      ["siteName", "Site name", "text"],
      ["professionalTitle", "Professional title", "text"],
      ["location", "Location", "text"],
      ["aboutBio", "About bio", "textarea"],
      ["educationLine", "Education line", "textarea"],
      ["portraitUrl", "Portrait image URL", "url"],
      ["cvUrl", "CV URL", "url"],
    ],
    hero: [
      ["heroHeadline", "Hero headline", "textarea"],
      ["heroSupporting", "Hero supporting copy", "textarea"],
      ["primaryCtaLabel", "Primary button label", "text"],
      ["secondaryCtaLabel", "Secondary button label", "text"],
      ["tertiaryCtaLabel", "Tertiary button label", "text"],
      ["closingCtaHeadline", "Closing section headline", "text"],
      ["closingCtaBody", "Closing section body", "textarea"],
    ],
    contact: [
      ["email", "Email", "text"],
      ["phonePrimary", "Primary phone", "text"],
      ["phoneSecondary", "Secondary phone", "text"],
      ["whatsapp", "WhatsApp number", "text"],
      ["socialHandle", "Social handle", "text"],
      ["socialUrl", "Social profile URL", "url"],
    ],
    seo: [
      ["seoTitle", "SEO title", "text"],
      ["seoDescription", "SEO description", "textarea"],
      ["ogImageUrl", "Social share image URL", "url"],
    ],
  };

  return (
    <form className="dash-card" onSubmit={submit}>
      <div className="dash-card-head">
        <h2 style={{ margin: 0 }}>Site content</h2>
        <button type="submit" className="dash-btn">
          Save section
        </button>
      </div>
      <p className="dash-empty">
        Edit one section at a time. Changes go live on the public site right away.
      </p>
      <div className="dash-tabs">
        {(
          [
            ["brand", "Brand & about"],
            ["hero", "Hero & CTAs"],
            ["contact", "Contact"],
            ["seo", "SEO"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={section === id ? "active" : ""}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="dash-field-grid" key={section}>
        {groups[section].map(([name, label, kind]) => (
          <div
            className="dash-field"
            key={name}
            style={kind === "textarea" ? { gridColumn: "1 / -1" } : undefined}
          >
            <label htmlFor={name}>{label}</label>
            {kind === "textarea" ? (
              <textarea
                id={name}
                name={name}
                rows={3}
                defaultValue={String(
                  (settings as unknown as Record<string, unknown>)[name] ?? ""
                )}
              />
            ) : (
              <input
                id={name}
                name={name}
                type={kind === "url" ? "url" : "text"}
                defaultValue={String(
                  (settings as unknown as Record<string, unknown>)[name] ?? ""
                )}
              />
            )}
          </div>
        ))}
      </div>
    </form>
  );
}

function ProjectsPanel({
  projects,
  onChange,
  onError,
}: {
  projects: Project[];
  onChange: () => Promise<void>;
  onError: (m: string) => void;
}) {
  const pageSize = 4;
  const [page, setPage] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const totalPages = Math.max(1, Math.ceil(projects.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const slice = projects.slice(safePage * pageSize, safePage * pageSize + pageSize);

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await createProject({
        title: String(fd.get("title")),
        organization: String(fd.get("organization") || "") || null,
        role: String(fd.get("role") || "") || null,
        summary: String(fd.get("summary")),
        coverImageUrl: String(fd.get("coverImageUrl") || "") || null,
        featured: fd.get("featured") === "on",
        status: "published",
      });
      e.currentTarget.reset();
      setShowCreate(false);
      setPage(0);
      await onChange();
    } catch (err) {
      onError(err instanceof Error ? err.message : "Create failed");
    }
  }

  return (
    <div className="dash-stack">
      <div className="dash-card">
        <div className="dash-card-head">
          <h2 style={{ margin: 0 }}>Projects</h2>
          <button
            type="button"
            className="dash-btn"
            onClick={() => setShowCreate((v) => !v)}
          >
            {showCreate ? "Close" : "+ New project"}
          </button>
        </div>
        <p className="dash-empty">
          {projects.length} project{projects.length === 1 ? "" : "s"} · edit one
          card at a time
        </p>

        {showCreate && (
          <form onSubmit={create} style={{ marginBottom: "0.85rem" }}>
            <div className="dash-field-grid">
              <div className="dash-field">
                <label>Title</label>
                <input name="title" required />
              </div>
              <div className="dash-field">
                <label>Organization</label>
                <input name="organization" />
              </div>
              <div className="dash-field">
                <label>Role</label>
                <input name="role" />
              </div>
              <div className="dash-field">
                <label>Cover image URL</label>
                <input name="coverImageUrl" placeholder="Paste from Media" />
              </div>
            </div>
            <div className="dash-field">
              <label>Summary</label>
              <textarea name="summary" required rows={2} />
            </div>
            <label
              style={{
                display: "flex",
                gap: "0.4rem",
                alignItems: "center",
                marginBottom: "0.75rem",
              }}
            >
              <input type="checkbox" name="featured" /> Featured on home
            </label>
            <button type="submit" className="dash-btn">
              Create project
            </button>
          </form>
        )}

        {slice.map((project) => (
          <details key={project.id} className="dash-item-card">
            <summary>
              <span>
                {project.title}
                <span
                  className={`dash-status ${project.status === "published" ? "done" : "wait"}`}
                  style={{ marginLeft: "0.5rem" }}
                >
                  {project.status}
                </span>
              </span>
              <span style={{ color: "#5c5c5c", fontSize: "0.75rem" }}>Edit</span>
            </summary>
            <form
              style={{ marginTop: "0.85rem" }}
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                try {
                  await updateProject(project.id, {
                    title: String(fd.get("title")),
                    organization: String(fd.get("organization") || "") || null,
                    role: String(fd.get("role") || "") || null,
                    summary: String(fd.get("summary")),
                    context: String(fd.get("context") || "") || null,
                    contribution: String(fd.get("contribution") || "") || null,
                    outcome: String(fd.get("outcome") || "") || null,
                    coverImageUrl: String(fd.get("coverImageUrl") || "") || null,
                    status: fd.get("status") as "draft" | "published",
                    featured: fd.get("featured") === "on",
                  });
                  await onChange();
                } catch (err) {
                  onError(err instanceof Error ? err.message : "Update failed");
                }
              }}
            >
              <div className="dash-field-grid">
                <div className="dash-field">
                  <label>Title</label>
                  <input name="title" defaultValue={project.title} required />
                </div>
                <div className="dash-field">
                  <label>Status</label>
                  <select name="status" defaultValue={project.status}>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <div className="dash-field">
                  <label>Organization</label>
                  <input
                    name="organization"
                    defaultValue={project.organization ?? ""}
                  />
                </div>
                <div className="dash-field">
                  <label>Role</label>
                  <input name="role" defaultValue={project.role ?? ""} />
                </div>
                <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
                  <label>Cover image URL</label>
                  <input
                    name="coverImageUrl"
                    defaultValue={project.coverImageUrl ?? ""}
                  />
                </div>
              </div>
              <div className="dash-field">
                <label>Summary</label>
                <textarea
                  name="summary"
                  rows={2}
                  defaultValue={project.summary}
                  required
                />
              </div>
              <div className="dash-field">
                <label>Context</label>
                <textarea
                  name="context"
                  rows={2}
                  defaultValue={project.context ?? ""}
                />
              </div>
              <div className="dash-field">
                <label>Contribution</label>
                <textarea
                  name="contribution"
                  rows={2}
                  defaultValue={project.contribution ?? ""}
                />
              </div>
              <div className="dash-field">
                <label>Outcome</label>
                <textarea
                  name="outcome"
                  rows={2}
                  defaultValue={project.outcome ?? ""}
                />
              </div>
              <label
                style={{
                  display: "flex",
                  gap: "0.4rem",
                  alignItems: "center",
                  marginBottom: "0.75rem",
                }}
              >
                <input
                  type="checkbox"
                  name="featured"
                  defaultChecked={project.featured}
                />{" "}
                Featured
              </label>
              <div className="dash-actions">
                <button type="submit" className="dash-btn">
                  Save
                </button>
                <a
                  className="dash-btn ghost"
                  href={`/work/${project.slug}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Preview
                </a>
                <button
                  type="button"
                  className="dash-btn warn"
                  onClick={async () => {
                    await deleteProject(project.id);
                    await onChange();
                  }}
                >
                  Delete
                </button>
              </div>
            </form>
          </details>
        ))}

        {!projects.length && <p className="dash-empty">No projects yet.</p>}

        {projects.length > pageSize && (
          <div className="dash-pager">
            <span>
              Page {safePage + 1} of {totalPages}
            </span>
            <div className="dash-actions">
              <button
                type="button"
                className="dash-btn ghost"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </button>
              <button
                type="button"
                className="dash-btn ghost"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function CollectionsPanel({
  data,
  onSaved,
  onError,
}: {
  data: PortfolioPayload;
  onSaved: () => Promise<void>;
  onError: (m: string) => void;
}) {
  const [tab, setTab] = useState<
    "proof" | "experience" | "leadership" | "capabilities"
  >("proof");

  return (
    <div className="dash-card">
      <h2>Collections</h2>
      <p className="dash-empty">
        Plain-language editors for the home metrics, experience, leadership, and
        capability sections.
      </p>
      <div className="dash-tabs">
        {(
          [
            ["proof", "Proof points"],
            ["experience", "Experience"],
            ["leadership", "Leadership"],
            ["capabilities", "Capabilities"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={tab === id ? "active" : ""}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "proof" && (
        <ProofEditor
          items={data.proofPoints}
          onSave={async (items) => {
            await replaceProofPoints(items);
            await onSaved();
          }}
          onError={onError}
        />
      )}
      {tab === "experience" && (
        <ExperienceEditor
          items={data.experience}
          onSave={async (items) => {
            await replaceExperience(items);
            await onSaved();
          }}
          onError={onError}
        />
      )}
      {tab === "leadership" && (
        <LeadershipEditor
          items={data.leadership}
          onSave={async (items) => {
            await replaceLeadership(items);
            await onSaved();
          }}
          onError={onError}
        />
      )}
      {tab === "capabilities" && (
        <CapabilityEditor
          items={data.capabilities}
          onSave={async (items) => {
            await replaceCapabilities(items);
            await onSaved();
          }}
          onError={onError}
        />
      )}
    </div>
  );
}

function ProofEditor({
  items,
  onSave,
  onError,
}: {
  items: PortfolioPayload["proofPoints"];
  onSave: (items: PortfolioPayload["proofPoints"]) => Promise<void>;
  onError: (m: string) => void;
}) {
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  return (
    <div>
      {rows.map((row, index) => (
        <div className="dash-item-card" key={row.id}>
          <div className="dash-field-grid">
            <div className="dash-field">
              <label>Big number / metric</label>
              <input
                value={row.metric}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, metric: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Short label</label>
              <input
                value={row.label}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, label: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
              <label>Context line</label>
              <input
                value={row.context}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, context: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="dash-btn warn"
            onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
          >
            Remove
          </button>
        </div>
      ))}
      <div className="dash-actions">
        <button
          type="button"
          className="dash-btn ghost"
          onClick={() =>
            setRows([
              ...rows,
              {
                id: newLocalId(),
                metric: "0",
                label: "New metric",
                context: "",
                sortOrder: rows.length,
                status: "published",
              },
            ])
          }
        >
          + Add proof point
        </button>
        <button
          type="button"
          className="dash-btn"
          onClick={async () => {
            try {
              await onSave(rows.map((r, i) => ({ ...r, sortOrder: i })));
            } catch (e) {
              onError(e instanceof Error ? e.message : "Save failed");
            }
          }}
        >
          Save proof points
        </button>
      </div>
    </div>
  );
}

function ExperienceEditor({
  items,
  onSave,
  onError,
}: {
  items: PortfolioPayload["experience"];
  onSave: (items: PortfolioPayload["experience"]) => Promise<void>;
  onError: (m: string) => void;
}) {
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  return (
    <div>
      {rows.map((row, index) => (
        <div className="dash-item-card" key={row.id}>
          <div className="dash-field-grid">
            <div className="dash-field">
              <label>Role / title</label>
              <input
                value={row.title}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, title: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Organization</label>
              <input
                value={row.organization}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, organization: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Start date</label>
              <input
                value={row.startDate}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, startDate: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>End date</label>
              <input
                value={row.endDate ?? ""}
                placeholder="Present"
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = {
                    ...row,
                    endDate: e.target.value || null,
                  };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
              <label>Summary</label>
              <textarea
                rows={2}
                value={row.summary}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, summary: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="dash-btn warn"
            onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
          >
            Remove
          </button>
        </div>
      ))}
      <div className="dash-actions">
        <button
          type="button"
          className="dash-btn ghost"
          onClick={() =>
            setRows([
              ...rows,
              {
                id: newLocalId(),
                organization: "",
                title: "New role",
                employmentType: null,
                startDate: "",
                endDate: null,
                summary: "",
                highlights: null,
                sortOrder: rows.length,
                status: "published",
              },
            ])
          }
        >
          + Add experience
        </button>
        <button
          type="button"
          className="dash-btn"
          onClick={async () => {
            try {
              await onSave(rows.map((r, i) => ({ ...r, sortOrder: i })));
            } catch (e) {
              onError(e instanceof Error ? e.message : "Save failed");
            }
          }}
        >
          Save experience
        </button>
      </div>
    </div>
  );
}

function LeadershipEditor({
  items,
  onSave,
  onError,
}: {
  items: PortfolioPayload["leadership"];
  onSave: (items: PortfolioPayload["leadership"]) => Promise<void>;
  onError: (m: string) => void;
}) {
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  return (
    <div>
      {rows.map((row, index) => (
        <div className="dash-item-card" key={row.id}>
          <div className="dash-field-grid">
            <div className="dash-field">
              <label>Title</label>
              <input
                value={row.title}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, title: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Organization</label>
              <input
                value={row.organization}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, organization: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
              <label>Summary</label>
              <textarea
                rows={2}
                value={row.summary}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, summary: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="dash-btn warn"
            onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
          >
            Remove
          </button>
        </div>
      ))}
      <div className="dash-actions">
        <button
          type="button"
          className="dash-btn ghost"
          onClick={() =>
            setRows([
              ...rows,
              {
                id: newLocalId(),
                organization: "",
                title: "New leadership item",
                startDate: "",
                endDate: null,
                summary: "",
                sortOrder: rows.length,
                status: "published",
              },
            ])
          }
        >
          + Add leadership
        </button>
        <button
          type="button"
          className="dash-btn"
          onClick={async () => {
            try {
              await onSave(rows.map((r, i) => ({ ...r, sortOrder: i })));
            } catch (e) {
              onError(e instanceof Error ? e.message : "Save failed");
            }
          }}
        >
          Save leadership
        </button>
      </div>
    </div>
  );
}

function CapabilityEditor({
  items,
  onSave,
  onError,
}: {
  items: PortfolioPayload["capabilities"];
  onSave: (items: PortfolioPayload["capabilities"]) => Promise<void>;
  onError: (m: string) => void;
}) {
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  return (
    <div>
      {rows.map((row, index) => (
        <div className="dash-item-card" key={row.id}>
          <div className="dash-field-grid">
            <div className="dash-field">
              <label>Group</label>
              <input
                value={row.groupName}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, groupName: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Title</label>
              <input
                value={row.title}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, title: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
              <label>Description</label>
              <textarea
                rows={2}
                value={row.description}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, description: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className="dash-btn warn"
            onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
          >
            Remove
          </button>
        </div>
      ))}
      <div className="dash-actions">
        <button
          type="button"
          className="dash-btn ghost"
          onClick={() =>
            setRows([
              ...rows,
              {
                id: newLocalId(),
                groupName: "General",
                title: "New capability",
                description: "",
                sortOrder: rows.length,
                status: "published",
              },
            ])
          }
        >
          + Add capability
        </button>
        <button
          type="button"
          className="dash-btn"
          onClick={async () => {
            try {
              await onSave(rows.map((r, i) => ({ ...r, sortOrder: i })));
            } catch (e) {
              onError(e instanceof Error ? e.message : "Save failed");
            }
          }}
        >
          Save capabilities
        </button>
      </div>
    </div>
  );
}

function NavigationPanel({
  items,
  onSaved,
  onError,
}: {
  items: PortfolioPayload["navigation"];
  onSaved: () => Promise<void>;
  onError: (m: string) => void;
}) {
  const [rows, setRows] = useState(items);
  useEffect(() => setRows(items), [items]);

  function move(index: number, dir: -1 | 1) {
    const next = [...rows];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setRows(next);
  }

  return (
    <div className="dash-card">
      <h2>Site navigation</h2>
      <p className="dash-empty">
        These links appear in the public header. Use a label people understand and
        a path like /work or /contact.
      </p>
      {rows.map((row, index) => (
        <div className="dash-item-card" key={row.id}>
          <div className="dash-field-grid">
            <div className="dash-field">
              <label>Label</label>
              <input
                value={row.label}
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, label: e.target.value };
                  setRows(next);
                }}
              />
            </div>
            <div className="dash-field">
              <label>Link path</label>
              <input
                value={row.href}
                placeholder="/work"
                onChange={(e) => {
                  const next = [...rows];
                  next[index] = { ...row, href: e.target.value };
                  setRows(next);
                }}
              />
            </div>
          </div>
          <div className="dash-actions">
            <button
              type="button"
              className="dash-btn ghost"
              onClick={() => move(index, -1)}
            >
              Move up
            </button>
            <button
              type="button"
              className="dash-btn ghost"
              onClick={() => move(index, 1)}
            >
              Move down
            </button>
            <button
              type="button"
              className="dash-btn warn"
              onClick={() => setRows(rows.filter((r) => r.id !== row.id))}
            >
              Remove
            </button>
          </div>
        </div>
      ))}
      <div className="dash-actions">
        <button
          type="button"
          className="dash-btn ghost"
          onClick={() =>
            setRows([
              ...rows,
              {
                id: newLocalId(),
                label: "New link",
                href: "/",
                sortOrder: rows.length,
                status: "published",
              },
            ])
          }
        >
          + Add link
        </button>
        <button
          type="button"
          className="dash-btn"
          onClick={async () => {
            try {
              await replaceNavigation(
                rows.map((r, i) => ({ ...r, sortOrder: i }))
              );
              await onSaved();
            } catch (e) {
              onError(e instanceof Error ? e.message : "Save failed");
            }
          }}
        >
          Save navigation
        </button>
      </div>
    </div>
  );
}

function MediaPanel({
  assets,
  onChange,
  onError,
}: {
  assets: Array<{
    id: string;
    url: string;
    originalName: string;
    mimeType: string;
    size: number;
  }>;
  onChange: () => Promise<void>;
  onError: (m: string) => void;
}) {
  const [filter, setFilter] = useState<"all" | "image" | "video" | "pdf">("all");
  const [drag, setDrag] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const { startUpload, isUploading } = useUploadThing("mediaUploader", {
    headers: () => {
      const token = getToken();
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      return headers;
    },
    onClientUploadComplete: async () => {
      await onChange();
    },
    onUploadError: (err) => onError(err.message || "Upload failed"),
  });

  const filtered = assets.filter((a) => {
    if (filter === "all") return true;
    if (filter === "image") return a.mimeType.startsWith("image/");
    if (filter === "video") return a.mimeType.startsWith("video/");
    return a.mimeType.includes("pdf");
  });

  async function uploadFiles(files: FileList | File[] | null) {
    if (!files || !files.length) return;
    await startUpload(Array.from(files));
  }

  return (
    <div className="dash-card">
      <div className="dash-card-head">
        <h2 style={{ margin: 0 }}>Media library</h2>
        <div className="dash-seg">
          {(
            [
              ["all", "All"],
              ["image", "Images"],
              ["video", "Video"],
              ["pdf", "PDF"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={filter === id ? "active" : ""}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`dash-drop${drag ? " drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={async (e) => {
          e.preventDefault();
          setDrag(false);
          await uploadFiles(e.dataTransfer.files);
        }}
        onClick={() => document.getElementById("dash-media-input")?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            document.getElementById("dash-media-input")?.click();
          }
        }}
      >
        <strong>
          {isUploading ? "Uploading…" : "Drop files here or click to upload"}
        </strong>
        <span>Images, video, or PDF · then copy the link into site fields</span>
        <input
          id="dash-media-input"
          type="file"
          accept="image/*,video/*,application/pdf"
          disabled={isUploading}
          hidden
          onChange={async (e) => {
            await uploadFiles(e.target.files);
            e.currentTarget.value = "";
          }}
        />
      </div>

      <div className="dash-media-grid" style={{ marginTop: "1rem" }}>
        {filtered.map((a) => (
          <div className="dash-media-item" key={a.id}>
            {a.mimeType.startsWith("video/") ? (
              <video src={a.url} muted />
            ) : a.mimeType.startsWith("image/") ? (
              <img src={a.url} alt={a.originalName} />
            ) : (
              <div
                style={{
                  height: 110,
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                }}
              >
                PDF
              </div>
            )}
            <div className="body">
              <strong style={{ fontSize: "0.78rem" }}>{a.originalName}</strong>
              <span
                style={{
                  display: "block",
                  fontSize: "0.68rem",
                  color: "#5c5c5c",
                  margin: "0.25rem 0 0.55rem",
                }}
              >
                {(a.size / 1024).toFixed(0)} KB
              </span>
              <div className="dash-actions">
                <button
                  type="button"
                  className="dash-btn ghost"
                  onClick={async () => {
                    await navigator.clipboard.writeText(a.url);
                    setCopied(a.id);
                    window.setTimeout(() => setCopied(null), 1600);
                  }}
                >
                  {copied === a.id ? "Copied" : "Copy link"}
                </button>
                <button
                  type="button"
                  className="dash-btn warn"
                  onClick={async () => {
                    await deleteMediaAsset(a.id);
                    await onChange();
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {!filtered.length && (
        <p className="dash-empty">
          {assets.length
            ? "No files in this filter."
            : "No uploads yet — drop a file above to get started."}
        </p>
      )}
    </div>
  );
}

function AuditPanel({
  logs,
}: {
  logs: Array<{
    id: string;
    action: string;
    entity: string;
    entityId?: string;
    createdAt?: string;
  }>;
}) {
  const pageSize = 8;
  const [layout, setLayout] = useState<"list" | "timeline" | "compact">("list");
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(logs.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const slice = logs.slice(safePage * pageSize, safePage * pageSize + pageSize);

  return (
    <div className="dash-card">
      <div className="dash-card-head">
        <h2 style={{ margin: 0 }}>Activity log</h2>
        <div className="dash-seg">
          {(
            [
              ["list", "Cards"],
              ["timeline", "Timeline"],
              ["compact", "Compact"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={layout === id ? "active" : ""}
              onClick={() => {
                setLayout(id);
                setPage(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="dash-empty">
        Recent admin actions on content and sign-ins. Account IDs are never shown.
      </p>

      {layout === "list" && (
        <div className="dash-list">
          {slice.map((l) => (
            <div className="dash-row" key={l.id}>
              <div className="meta">
                <strong>{humanAction(l.action, l.entity)}</strong>
                <span>
                  {l.createdAt ? formatFriendlyDateTime(l.createdAt) : "Just now"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {layout === "timeline" && (
        <div className="dash-timeline">
          {slice.map((l) => (
            <div className="dash-row" key={l.id}>
              <div className="meta">
                <strong>{humanAction(l.action, l.entity)}</strong>
                <span>
                  {l.createdAt ? formatFriendlyDateTime(l.createdAt) : "Just now"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {layout === "compact" && (
        <div>
          {slice.map((l) => (
            <div className="dash-compact-row" key={l.id}>
              <time>
                {l.createdAt ? formatFriendlyDate(l.createdAt) : "—"}
              </time>
              <strong>{humanAction(l.action, l.entity)}</strong>
              <span className="dash-status new">Logged</span>
            </div>
          ))}
        </div>
      )}

      {!logs.length && <p className="dash-empty">No activity yet.</p>}

      {logs.length > pageSize && (
        <div className="dash-pager">
          <span>
            Showing {safePage * pageSize + 1}–
            {Math.min((safePage + 1) * pageSize, logs.length)} of {logs.length}
          </span>
          <div className="dash-actions">
            <button
              type="button"
              className="dash-btn ghost"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="dash-btn ghost"
              disabled={safePage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
