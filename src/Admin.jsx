import { useEffect, useState } from "react";
import "./portal.css";
import "./animations.css";

const API = "http://localhost:8000";

function StatusChart({ bookings }) {
  const items = [
    ["pending", "#f59e0b"],
    ["confirmed", "#14b8a6"],
    ["cancelled", "#ef4444"],
  ].map(([s, color]) => ({
    s,
    color,
    n: bookings.filter((b) => b.status === s).length,
  }));
  const max = Math.max(1, ...items.map((i) => i.n));

  return (
    <div className="fx-chart">
      <h3>Bookings by status</h3>
      <svg viewBox="0 0 300 150" style={{ width: "100%" }}>
        {items.map((it, i) => {
          const h = (it.n / max) * 90;
          const x = 30 + i * 90;
          return (
            <g key={it.s}>
              <rect
                className="fx-bar"
                x={x}
                y={110 - h}
                width="50"
                height={h}
                rx="8"
                fill={it.color}
                style={{ animationDelay: `${i * 0.15}s` }}
              />
              <text x={x + 25} y={104 - h} textAnchor="middle" fontSize="13" fontWeight="700">
                {it.n}
              </text>
              <text x={x + 25} y="130" textAnchor="middle" fontSize="12">
                {it.s}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function Admin({ user, onBack, onLogout }) {
  const [tab, setTab] = useState("bookings");
  const [data, setData] = useState(null);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(false);

  const [dest, setDest] = useState({ name: "", location: "", description: "" });
  const [pkg, setPkg] = useState({
    destination_id: "",
    package_name: "",
    price: "",
    duration_days: "",
  });
  const [photo, setPhoto] = useState({ destination_id: "", file: null });
  const [photoKey, setPhotoKey] = useState(0);
  const [bk, setBk] = useState({ search: "", status: "all", date: "" });
  const [editDest, setEditDest] = useState(null);
  const [editPkg, setEditPkg] = useState(null);

  const load = () =>
    fetch(`${API}/admin.php`, { credentials: "include" })
      .then(async (r) => {
        const out = await r.json();
        if (!r.ok) {
          setToast({ error: true, text: out.error || "Cannot load admin data." });
        } else {
          setData(out);
        }
      })
      .catch(() =>
        setToast({ error: true, text: "Cannot reach the server." })
      );

  useEffect(() => {
    load();
  }, []);

  const send = async (payload, okText) => {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch(`${API}/admin.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const out = await res.json();
      if (res.ok) {
        setToast({ text: okText });
        await load();
        setBusy(false);
        return true;
      }
      setToast({ error: true, text: out.error || "Request failed." });
    } catch {
      setToast({ error: true, text: "Cannot reach the server." });
    }
    setBusy(false);
    return false;
  };

  const addDestination = async (e) => {
    e.preventDefault();
    const ok = await send({ action: "add_destination", ...dest }, "Destination added.");
    if (ok) setDest({ name: "", location: "", description: "" });
  };

  const addPackage = async (e) => {
    e.preventDefault();
    const ok = await send({ action: "add_package", ...pkg }, "Package added.");
    if (ok) {
      setPkg({ destination_id: "", package_name: "", price: "", duration_days: "" });
    }
  };

  const saveDestination = async (e) => {
    e.preventDefault();
    const ok = await send(
      { action: "update_destination", ...editDest },
      "Destination updated."
    );
    if (ok) setEditDest(null);
  };

  const savePackage = async (e) => {
    e.preventDefault();
    const ok = await send(
      { action: "update_package", ...editPkg },
      "Package updated."
    );
    if (ok) setEditPkg(null);
  };

  const deleteDestination = (d) => {
    if (!window.confirm(`Delete destination "${d.name}"? This cannot be undone.`)) return;
    send({ action: "delete_destination", id: d.id }, `Destination "${d.name}" deleted.`);
  };

  const deletePackage = (p) => {
    if (!window.confirm(`Delete package "${p.package_name}"? This cannot be undone.`)) return;
    send({ action: "delete_package", id: p.id }, `Package "${p.package_name}" deleted.`);
  };

  const uploadPhoto = async (e) => {
    e.preventDefault();
    if (!photo.destination_id || !photo.file) {
      setToast({ error: true, text: "Choose a destination and a photo first." });
      return;
    }
    setBusy(true);
    setToast(null);
    try {
      const form = new FormData();
      form.append("destination_id", photo.destination_id);
      form.append("image", photo.file);

      const res = await fetch(`${API}/upload_destination_image.php`, {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const out = await res.json();
      if (res.ok) {
        setToast({ text: `Photo saved as ${out.image}` });
        setPhoto({ destination_id: "", file: null });
        setPhotoKey(photoKey + 1);
      } else {
        setToast({ error: true, text: out.error || "Upload failed." });
      }
    } catch {
      setToast({ error: true, text: "Cannot reach the server." });
    }
    setBusy(false);
  };

  const setRole = (id, role) =>
    send(
      { action: "set_user_role", user_id: id, role },
      `User #${id} is now ${role}.`
    );

  const setReviewStatus = (id, status) =>
    send(
      { action: "set_review_status", review_id: id, status },
      `Review #${id} is now ${status}.`
    );

  const setStatus = (id, status) =>
    send(
      { action: "set_booking_status", booking_id: id, status },
      `Booking #${id} is now ${status}.`
    );

  const messages = data ? data.messages || [] : [];

  const filteredBookings = data
    ? data.bookings.filter((b) => {
        const q = bk.search.trim().toLowerCase();
        const text = `${b.full_name} ${b.email} ${b.package_name} ${b.destination}`.toLowerCase();
        if (q && !text.includes(q)) return false;
        if (bk.status !== "all" && b.status !== bk.status) return false;
        if (bk.date && String(b.travel_date || "").slice(0, 10) !== bk.date) return false;
        return true;
      })
    : [];

  const exportCsv = () => {
    const header = [
      "ID", "Tourist", "Email", "Tour", "Destination",
      "Travel date", "People", "Total (ETB)", "Booked", "Payment", "Status",
    ];
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = filteredBookings.map((b) => [
      b.id,
      b.full_name,
      b.email,
      b.package_name,
      b.destination,
      b.travel_date || "not set",
      b.people,
      b.total,
      b.booking_date,
      b.payment_status === "paid" ? "Paid" : "Unpaid",
      b.status,
    ]);
    const csv = [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="svc-page">
      <header className="svc-nav">
        <div className="svc-logo">✦ ADMIN · BAHIR DAR TOURISM</div>
        <div className="svc-user">
          <span>{user.full_name}</span>
          <button onClick={onBack}>Services</button>
          <button onClick={onLogout}>Log out</button>
        </div>
      </header>

      <section className="svc-hero">
        <h1>Admin Dashboard</h1>
        <p>Manage bookings, destinations and tour packages.</p>
      </section>

      {toast && (
        <div className="svc-toast">
          <div className={toast.error ? "err" : ""}>{toast.text}</div>
        </div>
      )}

      {data && (
        <>
          <section className="ad-stats">
            <div className="ad-stat">
              <b>{data.stats.users}</b>
              <span>Users</span>
            </div>
            <div className="ad-stat">
              <b>{data.stats.bookings}</b>
              <span>Bookings</span>
            </div>
            <div className="ad-stat">
              <b>{data.stats.pending_reviews}</b>
              <span>Reviews waiting</span>
            </div>
            <div className="ad-stat">
              <b>{data.stats.payments}</b>
              <span>Paid payments</span>
            </div>
            <div className="ad-stat">
              <b>{Number(data.stats.revenue).toLocaleString()} ETB</b>
              <span>Revenue</span>
            </div>
          </section>

          <StatusChart bookings={data.bookings} />

          <div className="svc-tabs">
            {[
              ["bookings", "Bookings"],
              ["users", "Users"],
              ["payments", "Payments"],
              ["reviews", "Reviews"],
              ["messages", `Messages (${messages.length})`],
              ["manage", "Manage"],
              ["destination", "Add destination"],
              ["package", "Add package"],
              ["photo", "Photos"],
            ].map(([key, label]) => (
              <button
                key={key}
                className={tab === key ? "active" : ""}
                onClick={() => {
                  setTab(key);
                  setToast(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "bookings" && (
            <section className="ad-wrap">
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 10,
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <input
                  placeholder="Search tourist, email or tour..."
                  value={bk.search}
                  onChange={(e) => setBk({ ...bk, search: e.target.value })}
                  style={{ flex: "1 1 220px", padding: 8 }}
                />
                <select
                  value={bk.status}
                  onChange={(e) => setBk({ ...bk, status: e.target.value })}
                  style={{ padding: 8 }}
                >
                  <option value="all">All statuses</option>
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="cancelled">cancelled</option>
                </select>
                <input
                  type="date"
                  value={bk.date}
                  onChange={(e) => setBk({ ...bk, date: e.target.value })}
                  style={{ padding: 8 }}
                />
                <button
                  onClick={() => setBk({ search: "", status: "all", date: "" })}
                >
                  Clear
                </button>
                <button
                  onClick={exportCsv}
                  disabled={filteredBookings.length === 0}
                >
                  Export CSV
                </button>
                <span>
                  Showing {filteredBookings.length} of {data.bookings.length} bookings
                </span>
              </div>

              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tourist</th>
                      <th>Tour</th>
                      <th>Travel date</th>
                      <th>People</th>
                      <th>Total</th>
                      <th>Booked</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length === 0 && (
                      <tr>
                        <td colSpan={9}>No bookings found.</td>
                      </tr>
                    )}
                    {filteredBookings.map((b) => (
                      <tr key={b.id}>
                        <td>{b.id}</td>
                        <td>
                          {b.full_name}
                          <br />
                          <small>{b.email}</small>
                        </td>
                        <td>
                          {b.package_name}
                          <br />
                          <small>{b.destination}</small>
                        </td>
                        <td>{b.travel_date || "not set"}</td>
                        <td>{b.people}</td>
                        <td>{Number(b.total).toLocaleString()} ETB</td>
                        <td>{b.booking_date}</td>
                        <td>
                          <span
                            className={`bk-badge ${
                              b.payment_status === "paid" ? "ok" : ""
                            }`}
                          >
                            {b.payment_status === "paid" ? "Paid" : "Unpaid"}
                          </span>
                        </td>
                        <td>
                          <select
                            disabled={busy}
                            value={b.status}
                            onChange={(e) => setStatus(b.id, e.target.value)}
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "users" && (
            <section className="ad-wrap">
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Joined</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td>{String(u.created_at).slice(0, 10)}</td>
                        <td>
                          {u.id === user.id ? (
                            <span className="bk-badge ok">{u.role} (you)</span>
                          ) : (
                            <select
                              disabled={busy}
                              value={u.role}
                              onChange={(e) => setRole(u.id, e.target.value)}
                            >
                              <option value="tourist">tourist</option>
                              <option value="admin">admin</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "payments" && (
            <section className="ad-wrap">
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Tourist</th>
                      <th>Tour</th>
                      <th>Booking</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.payments.length === 0 && (
                      <tr>
                        <td colSpan={8}>No payments yet.</td>
                      </tr>
                    )}
                    {data.payments.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.full_name}</td>
                        <td>{p.package_name}</td>
                        <td>#{p.booking_id}</td>
                        <td>{p.amount} ETB</td>
                        <td>{p.payment_method}</td>
                        <td>
                          <span
                            className={`bk-badge ${
                              p.payment_status === "paid" ? "ok" : ""
                            }`}
                          >
                            {p.payment_status}
                          </span>
                        </td>
                        <td>{String(p.payment_date).slice(0, 16)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "reviews" && (
            <section className="ad-wrap">
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Destination</th>
                      <th>Tourist</th>
                      <th>Rating</th>
                      <th>Comment</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.reviews.length === 0 && (
                      <tr>
                        <td colSpan={7}>No reviews yet.</td>
                      </tr>
                    )}
                    {data.reviews.map((r) => (
                      <tr key={r.id}>
                        <td>{r.id}</td>
                        <td>{r.destination}</td>
                        <td>{r.full_name}</td>
                        <td>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</td>
                        <td>{r.comment || "-"}</td>
                        <td>
                          <span
                            className={`bk-badge ${
                              r.status === "approved" ? "ok" : ""
                            }`}
                            style={
                              r.status === "rejected"
                                ? { background: "#fee2e2", color: "#991b1b" }
                                : undefined
                            }
                          >
                            {r.status}
                          </span>
                        </td>
                        <td>
                          {r.status !== "approved" && (
                            <button
                              disabled={busy}
                              onClick={() => setReviewStatus(r.id, "approved")}
                            >
                              Approve
                            </button>
                          )}{" "}
                          {r.status !== "rejected" && (
                            <button
                              disabled={busy}
                              onClick={() => setReviewStatus(r.id, "rejected")}
                            >
                              Reject
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "messages" && (
            <section className="ad-wrap">
              <div className="ad-scroll">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Message</th>
                      <th>Sent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {messages.length === 0 && (
                      <tr>
                        <td colSpan={5}>No messages yet.</td>
                      </tr>
                    )}
                    {messages.map((m) => (
                      <tr key={m.id}>
                        <td>{m.id}</td>
                        <td>{m.full_name}</td>
                        <td>
                          <a href={`mailto:${m.email}`}>{m.email}</a>
                        </td>
                        <td style={{ maxWidth: 360, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                          {m.message}
                        </td>
                        <td>{String(m.created_at).slice(0, 16)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "manage" && (
            <section className="ad-wrap">
              {editDest && (
                <form className="ad-form" onSubmit={saveDestination}>
                  <h3>Edit destination #{editDest.id}</h3>
                  <label>
                    Name
                    <input
                      value={editDest.name}
                      onChange={(e) =>
                        setEditDest({ ...editDest, name: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Location
                    <input
                      value={editDest.location || ""}
                      onChange={(e) =>
                        setEditDest({ ...editDest, location: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Description
                    <textarea
                      rows={3}
                      value={editDest.description || ""}
                      onChange={(e) =>
                        setEditDest({ ...editDest, description: e.target.value })
                      }
                    />
                  </label>
                  <button type="submit" disabled={busy}>
                    {busy ? "Saving..." : "Save changes"}
                  </button>{" "}
                  <button type="button" onClick={() => setEditDest(null)}>
                    Cancel
                  </button>
                </form>
              )}

              {editPkg && (
                <form className="ad-form" onSubmit={savePackage}>
                  <h3>Edit package #{editPkg.id}</h3>
                  <label>
                    Package name
                    <input
                      value={editPkg.package_name}
                      onChange={(e) =>
                        setEditPkg({ ...editPkg, package_name: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Price (ETB)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={editPkg.price}
                      onChange={(e) =>
                        setEditPkg({ ...editPkg, price: e.target.value })
                      }
                      required
                    />
                  </label>
                  <label>
                    Duration (days)
                    <input
                      type="number"
                      min="1"
                      value={editPkg.duration_days}
                      onChange={(e) =>
                        setEditPkg({ ...editPkg, duration_days: e.target.value })
                      }
                      required
                    />
                  </label>
                  <button type="submit" disabled={busy}>
                    {busy ? "Saving..." : "Save changes"}
                  </button>{" "}
                  <button type="button" onClick={() => setEditPkg(null)}>
                    Cancel
                  </button>
                </form>
              )}

              {data.manage.length === 0 && <p>No destinations yet.</p>}

              {data.manage.map((d) => (
                <div key={d.id} style={{ marginBottom: 24 }}>
                  <h3 style={{ marginBottom: 4 }}>
                    {d.name}{" "}
                    <button disabled={busy} onClick={() => setEditDest({ ...d })}>
                      Edit
                    </button>{" "}
                    <button disabled={busy} onClick={() => deleteDestination(d)}>
                      Delete
                    </button>
                  </h3>
                  <small>{d.location || "No location"}</small>

                  <div className="ad-scroll">
                    <table className="ad-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Package</th>
                          <th>Price</th>
                          <th>Days</th>
                          <th>Bookings</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {d.packages.length === 0 && (
                          <tr>
                            <td colSpan={6}>No packages yet.</td>
                          </tr>
                        )}
                        {d.packages.map((p) => (
                          <tr key={p.id}>
                            <td>{p.id}</td>
                            <td>{p.package_name}</td>
                            <td>{Number(p.price).toLocaleString()} ETB</td>
                            <td>{p.duration_days}</td>
                            <td>{p.bookings}</td>
                            <td>
                              <button
                                disabled={busy}
                                onClick={() => setEditPkg({ ...p })}
                              >
                                Edit
                              </button>{" "}
                              <button
                                disabled={busy}
                                onClick={() => deletePackage(p)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </section>
          )}

          {tab === "destination" && (
            <section className="ad-wrap">
              <form className="ad-form" onSubmit={addDestination}>
                <label>
                  Name
                  <input
                    value={dest.name}
                    onChange={(e) => setDest({ ...dest, name: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Location
                  <input
                    value={dest.location}
                    onChange={(e) =>
                      setDest({ ...dest, location: e.target.value })
                    }
                  />
                </label>
                <label>
                  Description
                  <textarea
                    rows={3}
                    value={dest.description}
                    onChange={(e) =>
                      setDest({ ...dest, description: e.target.value })
                    }
                  />
                </label>
                <button type="submit" disabled={busy}>
                  {busy ? "Saving..." : "Add destination"}
                </button>
              </form>
            </section>
          )}

          {tab === "package" && (
            <section className="ad-wrap">
              <form className="ad-form" onSubmit={addPackage}>
                <label>
                  Destination
                  <select
                    value={pkg.destination_id}
                    onChange={(e) =>
                      setPkg({ ...pkg, destination_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Choose...</option>
                    {data.destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Package name
                  <input
                    value={pkg.package_name}
                    onChange={(e) =>
                      setPkg({ ...pkg, package_name: e.target.value })
                    }
                    required
                  />
                </label>
                <label>
                  Price (ETB)
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={pkg.price}
                    onChange={(e) => setPkg({ ...pkg, price: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Duration (days)
                  <input
                    type="number"
                    min="1"
                    value={pkg.duration_days}
                    onChange={(e) =>
                      setPkg({ ...pkg, duration_days: e.target.value })
                    }
                    required
                  />
                </label>
                <button type="submit" disabled={busy}>
                  {busy ? "Saving..." : "Add package"}
                </button>
              </form>
            </section>
          )}

          {tab === "photo" && (
            <section className="ad-wrap">
              <form className="ad-form" onSubmit={uploadPhoto}>
                <label>
                  Destination
                  <select
                    value={photo.destination_id}
                    onChange={(e) =>
                      setPhoto({ ...photo, destination_id: e.target.value })
                    }
                    required
                  >
                    <option value="">Choose...</option>
                    {data.destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Photo (jpg, png or webp, maximum 2 MB)
                  <input
                    key={photoKey}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      setPhoto({ ...photo, file: e.target.files[0] || null })
                    }
                    required
                  />
                </label>
                <button type="submit" disabled={busy}>
                  {busy ? "Uploading..." : "Upload photo"}
                </button>
              </form>
            </section>
          )}
        </>
      )}
    </div>
  );
}