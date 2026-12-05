import { useEffect, useState } from "react";
import type { AnalyticsSummary, PortfolioPayload, Project } from "../shared/types";
import {
  createProject,
  deleteProject,
  fetchAdminPortfolio,
  fetchAnalytics,
  fetchMediaAssets,
  fetchMessages,
  logout,
  markMessageRead,
  replaceCapabilities,
  replaceExperience,
  replaceLeadership,
  replaceProofPoints,
  setToken,
  updateProject,
  updateSettings,
  type ContactMessage,
} from "../lib/api";
import { useUploadThing } from "../lib/uploadthing";

type Tab =
  | "overview"
  | "messages"
  | "settings"
  | "projects"
  | "collections"
  | "media";

export function DashboardPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    const [portfolio, summary, inbox] = await Promise.all([
      fetchAdminPortfolio(),
      fetchAnalytics(),
      fetchMessages(),
    ]);
    setData(portfolio);
    setAnalytics(summary);
    setMessages(inbox.messages);
  }

  useEffect(() => {
    refresh().catch((e: Error) => setError(e.message));
  }, []);

  async function onLogout() {
    try {
      await logout();
    } catch {
      /* ignore */
    }
    setToken(null);
    window.location.href = "/admin/login";
  }

  if (!data) {
    return (
      <div className="min-h-screen grid place-items-center">
        {error || "Loading admin…"}
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="bg-neutral-100 border-b border-neutral-400">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-xl font-bold">Portfolio Admin</h1>
            <p className="text-neutral-600 text-xs">Edit content · track visitors</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-full border border-[#3D00B7] text-[#3D00B7] px-4 py-2 hover:bg-[#3D00B7] hover:text-white"
          >
            Log out
          </button>
        </div>
        <nav className="max-w-6xl mx-auto px-4 pb-3 flex flex-wrap gap-2">
          {(
            [
              ["overview", "Analytics"],
              ["messages", `Messages${messages.some((m) => !m.read) ? ` (${messages.filter((m) => !m.read).length})` : ""}`],
              ["settings", "Settings"],
              ["projects", "Projects"],
              ["collections", "Collections"],
              ["media", "Media"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                tab === id
                  ? "bg-[#3D00B7] text-white"
                  : "bg-neutral-300 hover:bg-neutral-400"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        {(message || error) && (
          <p className={error ? "text-red-600" : "text-green-700"}>
            {error || message}
          </p>
        )}

        {tab === "overview" && analytics && (
          <section className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Page views", analytics.totalPageViews],
                ["Unique visitors", analytics.uniqueVisitors],
                ["CTA clicks", analytics.ctaClicks],
                ["Project opens", analytics.projectOpens],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="bg-neutral-100 border border-neutral-400 rounded-2xl p-5"
                >
                  <p className="text-neutral-600 text-xs uppercase tracking-wide">
                    {label}
                  </p>
                  <p className="text-3xl font-bold mt-2">{value}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="bg-neutral-100 border border-neutral-400 rounded-2xl p-5">
                <h2 className="font-bold mb-3">Top pages</h2>
                <ul className="space-y-2">
                  {analytics.topPages.map((p) => (
                    <li key={p.path} className="flex justify-between gap-4">
                      <span>{p.path}</span>
                      <span className="font-medium">{p.count}</span>
                    </li>
                  ))}
                  {!analytics.topPages.length && (
                    <li className="text-neutral-500">No data yet</li>
                  )}
                </ul>
              </div>
              <div className="bg-neutral-100 border border-neutral-400 rounded-2xl p-5">
                <h2 className="font-bold mb-3">Recent events</h2>
                <ul className="space-y-2 max-h-64 overflow-auto">
                  {analytics.recentEvents.map((e) => (
                    <li key={e.id} className="text-xs flex justify-between gap-3">
                      <span>
                        {e.eventType} {e.path || ""}
                      </span>
                      <span className="text-neutral-500">{e.createdAt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}

        {tab === "messages" && (
          <MessagesInbox
            messages={messages}
            onRead={async (id) => {
              await markMessageRead(id);
              await refresh();
            }}
          />
        )}

        {tab === "settings" && (
          <SettingsEditor
            settings={data.settings}
            onSave={async (payload) => {
              setError("");
              try {
                await updateSettings(payload);
                setMessage("Settings saved");
                await refresh();
              } catch (e) {
                setError(e instanceof Error ? e.message : "Save failed");
              }
            }}
          />
        )}

        {tab === "projects" && (
          <ProjectsEditor
            projects={data.projects}
            onChange={async () => {
              setMessage("Projects updated");
              await refresh();
            }}
            onError={(msg) => setError(msg)}
          />
        )}

        {tab === "collections" && (
          <CollectionsEditor
            data={data}
            onSaved={async () => {
              setMessage("Collection saved");
              await refresh();
            }}
            onError={(msg) => setError(msg)}
          />
        )}

        {tab === "media" && (
          <MediaUploader
            onUploaded={async () => {
              setMessage("File uploaded — copy the URL into settings or projects");
            }}
            onError={(msg) => setError(msg)}
          />
        )}
      </main>
    </div>
  );
}

function SettingsEditor({
  settings,
  onSave,
}: {
  settings: PortfolioPayload["settings"];
  onSave: (payload: Record<string, string>) => Promise<void>;
}) {
  const fields = [
    "siteName",
    "professionalTitle",
    "location",
    "heroHeadline",
    "heroSupporting",
    "primaryCtaLabel",
    "secondaryCtaLabel",
    "closingCtaHeadline",
    "closingCtaBody",
    "email",
    "phonePrimary",
    "whatsapp",
    "socialHandle",
    "aboutBio",
    "educationLine",
    "seoTitle",
    "seoDescription",
    "portraitUrl",
    "cvUrl",
  ] as const;

  return (
    <form
      className="bg-neutral-100 border border-neutral-400 rounded-2xl p-6 space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const payload: Record<string, string> = {};
        fields.forEach((f) => {
          payload[f] = String(form.get(f) ?? "");
        });
        void onSave(payload);
      }}
    >
      <h2 className="font-bold text-lg">Site settings</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => (
          <label key={field} className="block space-y-1 md:col-span-2">
            <span className="font-medium text-xs uppercase tracking-wide text-neutral-600">
              {field}
            </span>
            {["heroHeadline", "heroSupporting", "aboutBio", "closingCtaBody", "seoDescription"].includes(
              field
            ) ? (
              <textarea
                name={field}
                defaultValue={String((settings as unknown as Record<string, string | null>)[field] ?? "")}
                rows={3}
                className="w-full rounded-xl border border-neutral-400 px-3 py-2"
              />
            ) : (
              <input
                name={field}
                defaultValue={String((settings as unknown as Record<string, string | null>)[field] ?? "")}
                className="w-full rounded-xl border border-neutral-400 px-3 py-2"
              />
            )}
          </label>
        ))}
      </div>
      <button
        type="submit"
        className="rounded-full bg-[#3D00B7] text-white px-6 py-3 font-medium"
      >
        Save settings
      </button>
    </form>
  );
}

function ProjectsEditor({
  projects,
  onChange,
  onError,
}: {
  projects: Project[];
  onChange: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  return (
    <div className="space-y-6">
      <form
        className="bg-neutral-100 border border-neutral-400 rounded-2xl p-6 space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          try {
            await createProject({
              title: String(form.get("title")),
              summary: String(form.get("summary")),
              organization: String(form.get("organization") || "") || null,
              role: String(form.get("role") || "") || null,
              featured: true,
              status: "published",
            });
            e.currentTarget.reset();
            await onChange();
          } catch (err) {
            onError(err instanceof Error ? err.message : "Create failed");
          }
        }}
      >
        <h2 className="font-bold text-lg">Add project</h2>
        <input name="title" required placeholder="Title" className="w-full rounded-xl border px-3 py-2" />
        <input name="organization" placeholder="Organization" className="w-full rounded-xl border px-3 py-2" />
        <input name="role" placeholder="Role" className="w-full rounded-xl border px-3 py-2" />
        <textarea name="summary" required placeholder="Summary" rows={3} className="w-full rounded-xl border px-3 py-2" />
        <button type="submit" className="rounded-full bg-[#3D00B7] text-white px-5 py-2">
          Create
        </button>
      </form>

      <div className="space-y-4">
        {projects.map((project) => (
          <details
            key={project.id}
            className="bg-neutral-100 border border-neutral-400 rounded-2xl p-4"
          >
            <summary className="font-medium cursor-pointer">
              {project.title}{" "}
              <span className="text-neutral-500">({project.status})</span>
            </summary>
            <form
              className="mt-4 space-y-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                try {
                  await updateProject(project.id, {
                    title: String(form.get("title")),
                    summary: String(form.get("summary")),
                    context: String(form.get("context") || "") || null,
                    contribution: String(form.get("contribution") || "") || null,
                    outcome: String(form.get("outcome") || "") || null,
                    status: String(form.get("status")) as "draft" | "published",
                  });
                  await onChange();
                } catch (err) {
                  onError(err instanceof Error ? err.message : "Update failed");
                }
              }}
            >
              <input name="title" defaultValue={project.title} className="w-full rounded-xl border px-3 py-2" />
              <textarea name="summary" defaultValue={project.summary} rows={2} className="w-full rounded-xl border px-3 py-2" />
              <textarea name="context" defaultValue={project.context ?? ""} rows={2} className="w-full rounded-xl border px-3 py-2" placeholder="Context" />
              <textarea name="contribution" defaultValue={project.contribution ?? ""} rows={2} className="w-full rounded-xl border px-3 py-2" placeholder="Contribution" />
              <textarea name="outcome" defaultValue={project.outcome ?? ""} rows={2} className="w-full rounded-xl border px-3 py-2" placeholder="Outcome" />
              <select name="status" defaultValue={project.status} className="rounded-xl border px-3 py-2">
                <option value="published">published</option>
                <option value="draft">draft</option>
              </select>
              <div className="flex gap-3">
                <button type="submit" className="rounded-full bg-[#3D00B7] text-white px-4 py-2">
                  Save
                </button>
                <button
                  type="button"
                  className="rounded-full border border-red-600 text-red-600 px-4 py-2"
                  onClick={async () => {
                    if (!confirm("Delete this project?")) return;
                    try {
                      await deleteProject(project.id);
                      await onChange();
                    } catch (err) {
                      onError(err instanceof Error ? err.message : "Delete failed");
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </form>
          </details>
        ))}
      </div>
    </div>
  );
}

function CollectionsEditor({
  data,
  onSaved,
  onError,
}: {
  data: PortfolioPayload;
  onSaved: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  return (
    <div className="space-y-6">
      <JsonCollection
        title="Proof points (JSON array)"
        initial={data.proofPoints}
        onSave={async (items) => {
          try {
            await replaceProofPoints(items);
            await onSaved();
          } catch (e) {
            onError(e instanceof Error ? e.message : "Save failed");
          }
        }}
      />
      <JsonCollection
        title="Experience (JSON array)"
        initial={data.experience}
        onSave={async (items) => {
          try {
            await replaceExperience(items);
            await onSaved();
          } catch (e) {
            onError(e instanceof Error ? e.message : "Save failed");
          }
        }}
      />
      <JsonCollection
        title="Leadership (JSON array)"
        initial={data.leadership}
        onSave={async (items) => {
          try {
            await replaceLeadership(items);
            await onSaved();
          } catch (e) {
            onError(e instanceof Error ? e.message : "Save failed");
          }
        }}
      />
      <JsonCollection
        title="Capabilities (JSON array)"
        initial={data.capabilities}
        onSave={async (items) => {
          try {
            await replaceCapabilities(items);
            await onSaved();
          } catch (e) {
            onError(e instanceof Error ? e.message : "Save failed");
          }
        }}
      />
    </div>
  );
}

function JsonCollection({
  title,
  initial,
  onSave,
}: {
  title: string;
  initial: unknown;
  onSave: (items: unknown[]) => Promise<void>;
}) {
  const [value, setValue] = useState(JSON.stringify(initial, null, 2));
  return (
    <div className="bg-neutral-100 border border-neutral-400 rounded-2xl p-5 space-y-3">
      <h2 className="font-bold">{title}</h2>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={12}
        className="w-full font-mono text-xs rounded-xl border px-3 py-2"
      />
      <button
        type="button"
        className="rounded-full bg-[#3D00B7] text-white px-5 py-2"
        onClick={async () => {
          const items = JSON.parse(value);
          await onSave(items);
        }}
      >
        Save collection
      </button>
    </div>
  );
}

function MessagesInbox({
  messages,
  onRead,
}: {
  messages: ContactMessage[];
  onRead: (id: string) => Promise<void>;
}) {
  return (
    <div className="bg-neutral-100 border border-neutral-400 rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-lg">Contact messages</h2>
      <p className="text-neutral-600 text-sm">
        Enquiries from the public contact form. Each submit also opens WhatsApp
        to your admin number with the message prefilled.
      </p>
      <ul className="space-y-3">
        {messages.map((m) => (
          <li
            key={m.id}
            className={`rounded-xl border p-4 ${
              m.read
                ? "border-neutral-400 bg-neutral-200/40"
                : "border-[#3D00B7]/40 bg-white"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{m.name}</p>
                <a
                  href={`mailto:${m.email}`}
                  className="text-sm text-neutral-600 underline"
                >
                  {m.email}
                </a>
              </div>
              <div className="text-right text-xs text-neutral-500 space-y-1">
                <p>{new Date(m.createdAt).toLocaleString()}</p>
                <p>{m.whatsappSent ? "WhatsApp link opened" : "No WhatsApp number"}</p>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
              {m.message}
            </p>
            {!m.read && (
              <button
                type="button"
                onClick={() => onRead(m.id)}
                className="mt-3 rounded-full border border-[#3D00B7] px-3 py-1 text-xs font-semibold text-[#3D00B7] hover:bg-[#3D00B7] hover:text-white"
              >
                Mark read
              </button>
            )}
          </li>
        ))}
        {!messages.length && (
          <li className="text-neutral-500">No messages yet.</li>
        )}
      </ul>
    </div>
  );
}

function MediaUploader({
  onUploaded,
  onError,
}: {
  onUploaded: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [url, setUrl] = useState("");
  const [assets, setAssets] = useState<
    Array<{ id: string; url: string; originalName: string; mimeType: string }>
  >([]);

  useEffect(() => {
    fetchMediaAssets()
      .then((r) => setAssets(r.assets))
      .catch(() => undefined);
  }, []);

  const { startUpload, isUploading } = useUploadThing("mediaUploader", {
    headers: () => {
      const token = localStorage.getItem("debbie_admin_token");
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;
      return headers;
    },
    onClientUploadComplete: async (files) => {
      const first = files?.[0] as
        | { ufsUrl?: string; url: string }
        | undefined;
      if (first) {
        setUrl(first.ufsUrl || first.url);
        await onUploaded();
        const latest = await fetchMediaAssets();
        setAssets(latest.assets);
      }
    },
    onUploadError: (err) => {
      onError(err.message || "Upload failed");
    },
  });

  return (
    <div className="bg-neutral-100 border border-neutral-400 rounded-2xl p-6 space-y-4">
      <h2 className="font-bold text-lg">Upload media (UploadThing)</h2>
      <p className="text-neutral-600">
        Images, video, or PDF. Paste the returned URL into portrait, CV, or
        project cover fields.
      </p>
      <input
        type="file"
        accept="image/*,video/*,application/pdf"
        disabled={isUploading}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          await startUpload([file]);
        }}
      />
      {isUploading && <p className="text-sm text-neutral-600">Uploading…</p>}
      {url && (
        <p className="text-sm break-all">
          Uploaded URL: <code>{url}</code>
        </p>
      )}
      {!!assets.length && (
        <ul className="space-y-2 border-t border-neutral-400 pt-4">
          {assets.slice(0, 20).map((a) => (
            <li key={a.id} className="text-xs break-all">
              <span className="font-medium">{a.originalName}</span> ·{" "}
              <code>{a.url}</code>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
