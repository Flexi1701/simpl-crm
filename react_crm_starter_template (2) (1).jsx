import React, { useEffect, useState } from "react";

// Simple single-file React CRM starter template (fixed)
// Drop into src/App.jsx (or App.tsx with tiny edits) in a Create React App or Vite + React project.
// TailwindCSS utility classes are used for styling. Install Tailwind or replace classes with your own CSS.
// This file provides: Contacts list, add/edit modal, search/filter, localStorage persistence, small dashboard cards.

export default function App() {
  const [contacts, setContacts] = useState(() => {
    try {
      const raw = localStorage.getItem("crm_contacts_v1");
      return raw ? JSON.parse(raw) : sampleContacts();
    } catch (e) {
      return sampleContacts();
    }
  });

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    localStorage.setItem("crm_contacts_v1", JSON.stringify(contacts));
  }, [contacts]);

  function sampleContacts() {
    return [
      {
        id: 1,
        name: "Alice Johnson",
        company: "Acme Corp",
        email: "alice@acme.com",
        phone: "+91-9876543210",
        status: "Lead",
        lastContact: "2025-09-01",
        nextFollowUp: "2025-09-12",
        notes: "Interested in demo",
      },
      {
        id: 2,
        name: "Bob Smith",
        company: "Beta Ltd",
        email: "bob@beta.com",
        phone: "+91-9123456780",
        status: "Prospect",
        lastContact: "2025-09-05",
        nextFollowUp: "2025-09-15",
        notes: "Requested pricing",
      },
    ];
  }

  function resetDemo() {
    if (!confirm("Reset demo contacts? This will overwrite your saved contacts.")) return;
    const samples = sampleContacts();
    setContacts(samples);
  }

  function addOrUpdate(contact) {
    if (contact.id) {
      setContacts((prev) => prev.map((c) => (c.id === contact.id ? contact : c)));
    } else {
      const id = Date.now();
      setContacts((prev) => [{ ...contact, id }, ...prev]);
    }
    setShowModal(false);
    setEditing(null);
  }

  function removeContact(id) {
    if (!confirm("Delete this contact?")) return;
    setContacts((prev) => prev.filter((c) => c.id !== id));
  }

  const filtered = contacts.filter((c) => {
    const q = query.trim().toLowerCase();
    if (statusFilter && c.status !== statusFilter) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.company || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  const counts = contacts.reduce(
    (acc, c) => {
      acc.total++;
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    },
    { total: 0 }
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <header className="max-w-6xl mx-auto mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">TinyCRM — React starter</h1>
          <p className="text-sm text-gray-600 mt-1">Contacts, quick notes, follow-ups. No vendor lock-in. You own the data.</p>
        </div>
        <div className="flex gap-3 items-center">
          <button
            className="px-3 py-1 bg-white border rounded shadow-sm text-sm"
            onClick={() => {
              setShowModal(true);
              setEditing(null);
            }}
          >
            + New Contact
          </button>
          <button className="px-3 py-1 bg-white border rounded text-sm" onClick={resetDemo}>
            Reset Demo
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 bg-white p-4 rounded shadow-sm">
          <div className="mb-4">
            <label className="block text-xs text-gray-600">Search</label>
            <input value={query} onChange={(e) => setQuery(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" placeholder="Search name, company, email" />
          </div>

          <div className="mb-4">
            <label className="block text-xs text-gray-600">Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded">
              <option value="">All</option>
              <option>Lead</option>
              <option>Prospect</option>
              <option>Customer</option>
              <option>Dead</option>
            </select>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Total</span><strong>{counts.total}</strong></div>
            <div className="flex justify-between"><span>Leads</span><strong>{counts.Lead || 0}</strong></div>
            <div className="flex justify-between"><span>Prospects</span><strong>{counts.Prospect || 0}</strong></div>
            <div className="flex justify-between"><span>Customers</span><strong>{counts.Customer || 0}</strong></div>
          </div>
        </aside>

        <section className="lg:col-span-3">
          <div className="bg-white p-4 rounded shadow-sm mb-4">
            <h2 className="font-semibold mb-2">Contacts ({filtered.length})</h2>

            <table className="w-full text-sm table-auto">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b">
                  <th className="py-2">Name</th>
                  <th>Company</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Next Follow-up</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} className="border-b hover:bg-gray-50">
                    <td className="py-2">
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-gray-500">{c.phone}</div>
                    </td>
                    <td>{c.company}</td>
                    <td>{c.email}</td>
                    <td>
                      <span className={`inline-block px-2 py-1 text-xs rounded ${statusPillClass(c.status)}`}>{c.status}</span>
                    </td>
                    <td>{c.nextFollowUp || "—"}</td>
                    <td className="text-right">
                      <button className="text-sm mr-2" onClick={() => { setEditing(c); setShowModal(true); }}>
                        Edit
                      </button>
                      <button className="text-sm text-red-600" onClick={() => removeContact(c.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">No contacts found</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SmallCard title="Open Leads" value={counts.Lead || 0} />
            <SmallCard title="Prospects" value={counts.Prospect || 0} />
            <SmallCard title="Customers" value={counts.Customer || 0} />
          </div>
        </section>
      </main>

      {showModal && (
        <Modal onClose={() => { setShowModal(false); setEditing(null); }}>
          <ContactForm initial={editing} onSubmit={addOrUpdate} onCancel={() => { setShowModal(false); setEditing(null); }} />
        </Modal>
      )}
    </div>
  );
}

// Small, presentational card component. Capitalized so React treats it as a component.
function SmallCard({ title, value }) {
  return (
    <div className="bg-white p-4 rounded shadow-sm">
      <div className="text-xs text-gray-500">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

function statusPillClass(status) {
  switch (status) {
    case "Lead":
      return "bg-yellow-100 text-yellow-800";
    case "Prospect":
      return "bg-blue-100 text-blue-800";
    case "Customer":
      return "bg-green-100 text-green-800";
    case "Dead":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function Modal({ children, onClose }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative z-50 w-full max-w-2xl p-6">
        <div className="bg-white rounded shadow-lg p-4">{children}</div>
      </div>
    </div>
  );
}

function ContactForm({ initial, onSubmit, onCancel }) {
  const defaultForm = {
    name: "",
    company: "",
    email: "",
    phone: "",
    status: "Lead",
    lastContact: "",
    nextFollowUp: "",
    notes: "",
  };

  const [form, setForm] = useState(initial ?? defaultForm);

  useEffect(() => {
    setForm(initial ?? defaultForm);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    // basic validation
    if (!form.name) {
      alert("Name is required");
      return;
    }
    onSubmit({ ...form, id: initial?.id });
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-600">Name</label>
          <input value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600">Company</label>
          <input value={form.company} onChange={(e) => update("company", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs text-gray-600">Email</label>
          <input value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600">Phone</label>
          <input value={form.phone} onChange={(e) => update("phone", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600">Status</label>
          <select value={form.status} onChange={(e) => update("status", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded">
            <option>Lead</option>
            <option>Prospect</option>
            <option>Customer</option>
            <option>Dead</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-600">Last Contact</label>
          <input type="date" value={form.lastContact} onChange={(e) => update("lastContact", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
        <div>
          <label className="block text-xs text-gray-600">Next Follow-up</label>
          <input type="date" value={form.nextFollowUp} onChange={(e) => update("nextFollowUp", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" />
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-600">Notes</label>
        <textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} className="w-full mt-1 px-3 py-2 border rounded" rows={3} />
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-3 py-1 border rounded">Cancel</button>
        <button type="submit" className="px-3 py-1 bg-blue-600 text-white rounded">Save</button>
      </div>
    </form>
  );
}

/*
  Installation notes (put somewhere visible in your project README):
  - Create React App / Vite recommended.
  - TailwindCSS makes the UI look like the demo; you can remove Tailwind classes or replace them with your CSS.
  - Drop this file into src/App.jsx and run `npm start` or `yarn dev`.
  - Persistence uses localStorage: key `crm_contacts_v1`.
  - Extend with a backend later (Node/Express + SQLite/Postgres) if you want multi-user sync.
*/
