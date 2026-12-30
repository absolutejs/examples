import { Head } from "@absolutejs/absolute/react/components";
import { type FormEvent, useEffect, useState } from "react";
import {
  emptyLead,
  fetchRecentContacts,
  submitLead,
} from "../../shared/browser";
import {
  FRAMEWORKS,
  FRAMEWORK_DESCRIPTIONS,
  FRAMEWORK_SNIPPETS,
  PAGE_HEADLINE,
  PAGE_SUBHEADLINE,
  PAGE_TAGLINE,
  formatRelativeTime,
  type LeadFormPayload,
  type SavedContact,
} from "../../../shared/demo";

type ReactCRMDemoProps = {
  cssPath?: string;
};

const POLL_INTERVAL_MS = 5_000;

const Header = () => (
  <>
    <header className="crm-header">
      <div className="crm-header__brand">
        <strong>@absolutejs/crm</strong>
        <span>{PAGE_TAGLINE}</span>
      </div>
      <nav aria-label="Frameworks" className="crm-nav">
        {FRAMEWORKS.map((framework) => (
          <a
            className={framework.id === "react" ? "is-active" : ""}
            href={framework.href}
            key={framework.id}
          >
            {framework.label}
          </a>
        ))}
      </nav>
    </header>
    <section className="crm-hero">
      <h1>{PAGE_HEADLINE}</h1>
      <p>{PAGE_SUBHEADLINE}</p>
      <p style={{ marginTop: "0.75rem" }}>
        <strong>React: </strong>
        {FRAMEWORK_DESCRIPTIONS.react}
      </p>
    </section>
  </>
);

const Contact = ({ contact }: { contact: SavedContact }) => (
  <article className="crm-contact">
    <span className="crm-contact__time">
      {formatRelativeTime(contact.createdAt)}
    </span>
    <div className="crm-contact__name">
      {(contact.firstName ?? "") +
        (contact.lastName ? ` ${contact.lastName}` : "")}
      {!contact.firstName && !contact.lastName && "(unnamed)"}
    </div>
    <div className="crm-contact__meta">
      {contact.email ?? "—"}
      {contact.phone ? ` · ${contact.phone}` : ""}
      {contact.company ? ` · ${contact.company}` : ""}
    </div>
  </article>
);

const RecentContacts = ({ contacts }: { contacts: SavedContact[] }) => (
  <div className="crm-card">
    <h2>Recent contacts</h2>
    <div className="crm-contacts">
      {contacts.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>
          No leads yet — submit the form to see one land here.
        </p>
      ) : (
        contacts.map((contact) => (
          <Contact contact={contact} key={contact.id} />
        ))
      )}
    </div>
  </div>
);

const LeadForm = ({
  onRefresh,
}: {
  onRefresh: (contacts: SavedContact[]) => void;
}) => {
  const [form, setForm] = useState<LeadFormPayload>(emptyLead());
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setStatus(null);
    const result = await submitLead(form);
    setSubmitting(false);
    if (!result.ok) {
      setStatus({
        kind: "error",
        message: result.error ?? "Submission failed",
      });

      return;
    }
    setStatus({
      kind: "success",
      message: `Lead captured (${result.contact?.id ?? "unknown id"})`,
    });
    setForm(emptyLead());
    const refreshed = await fetchRecentContacts();
    onRefresh(refreshed);
  };

  return (
    <div className="crm-card">
      <h2>Lead capture form</h2>
      <form className="crm-form" onSubmit={onSubmit}>
        <div className="crm-form__row">
          <label>
            First name
            <input
              name="firstName"
              onChange={(event) =>
                setForm({ ...form, firstName: event.target.value })
              }
              required
              value={form.firstName}
            />
          </label>
          <label>
            Last name
            <input
              name="lastName"
              onChange={(event) =>
                setForm({ ...form, lastName: event.target.value })
              }
              required
              value={form.lastName}
            />
          </label>
        </div>
        <label>
          Email
          <input
            name="email"
            onChange={(event) =>
              setForm({ ...form, email: event.target.value })
            }
            required
            type="email"
            value={form.email}
          />
        </label>
        <div className="crm-form__row">
          <label>
            Phone
            <input
              name="phone"
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
              value={form.phone}
            />
          </label>
          <label>
            Company
            <input
              name="company"
              onChange={(event) =>
                setForm({ ...form, company: event.target.value })
              }
              value={form.company}
            />
          </label>
        </div>
        <label>
          Notes
          <textarea
            name="notes"
            onChange={(event) =>
              setForm({ ...form, notes: event.target.value })
            }
            rows={3}
            value={form.notes ?? ""}
          />
        </label>
        <button
          className="crm-form__submit"
          disabled={submitting}
          type="submit"
        >
          {submitting ? "Submitting…" : "Capture lead"}
        </button>
        {status && (
          <div className={`crm-status is-${status.kind}`} role="status">
            {status.message}
          </div>
        )}
      </form>
      <pre className="crm-snippet">{FRAMEWORK_SNIPPETS.react}</pre>
    </div>
  );
};

export const ReactCRMDemo = ({ cssPath }: ReactCRMDemoProps) => {
  const [contacts, setContacts] = useState<SavedContact[]>([]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      const next = await fetchRecentContacts();
      if (!cancelled) setContacts(next);
    };
    void refresh();
    const interval = setInterval(refresh, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <html lang="en">
      <Head
        title="AbsoluteJS CRM Example — React"
        {...(cssPath ? { cssPath } : {})}
      />
      <body className="crm-page">
        <div className="crm-shell">
          <Header />
          <div className="crm-grid">
            <LeadForm onRefresh={setContacts} />
            <RecentContacts contacts={contacts} />
          </div>
          <footer className="crm-footer">
            Backed by `@absolutejs/crm` runtime — same backend for all 6
            framework pages.
          </footer>
        </div>
      </body>
    </html>
  );
};
