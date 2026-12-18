import { useEffect, useState } from "react";
import "./portal.css";
import "./animations.css";
import Reviews from "./Reviews";
import Tilt from "./Tilt";
import Profile from "./Profile";
import Contact from "./Contact";

const API = "http://localhost:8000";

async function postJson(path, body) {
  const res = await fetch(`${API}/${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { ok: res.ok, data };
}

const today = () => new Date().toLocaleDateString("en-CA");
const money = (n) => Number(n).toLocaleString();

const titles = {
  services: ["Our Services", "Choose a destination, pick a date and book a tour package."],
  bookings: ["My Bookings", "See your bookings and pay for them."],
  profile: ["My Profile", "Change your name or password."],
  contact: ["Contact Us", "Send us a message."],
};

const tabs = ["services", "bookings", "profile", "contact"];

export default function Services({ user, onLogout, onHome, onAdmin }) {
  const [tab, setTab] = useState("services");
  const [places, setPlaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [busy, setBusy] = useState(null);
  const [methods, setMethods] = useState({});
  const [forms, setForms] = useState({});
  const [search, setSearch] = useState("");

  const setForm = (id, patch) =>
    setForms({ ...forms, [id]: { ...forms[id], ...patch } });

  const loadBookings = () =>
    fetch(`${API}/my_bookings.php`, { credentials: "include" })
      .then((r) => r.json())
      .then(setBookings)
      .catch(() => setToast({ error: true, text: "Cannot load your bookings." }));

  useEffect(() => {
    fetch(`${API}/destinations.php`)
      .then((r) => r.json())
      .then((rows) => {
        const map = new Map();
        rows.forEach((r) => {
          if (!map.has(r.id)) {
            map.set(r.id, {
              id: r.id,
              name: r.name,
              location: r.location,
              description: r.description,
              image: r.image,
              packages: [],
            });
          }
          if (r.package_id) {
            map.get(r.id).packages.push({
              id: r.package_id,
              name: r.package_name,
              price: r.price,
              days: r.duration_days,
            });
          }
        });
        setPlaces([...map.values()]);
        setLoading(false);
      })
      .catch(() => {
        setToast({
          error: true,
          text: "Cannot load destinations. Is PHP running on port 8000?",
        });
        setLoading(false);
      });
    loadBookings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = places.filter((p) =>
    `${p.name} ${p.location}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  const book = async (pkg) => {
    const f = forms[pkg.id] || {};
    const travelDate = f.date || "";
    const people = Number(f.people || 1);

    if (!travelDate) {
      setToast({ error: true, text: "Choose a travel date first." });
      return;
    }
    if (!Number.isInteger(people) || people < 1 || people > 20) {
      setToast({ error: true, text: "People must be from 1 to 20." });
      return;
    }

    setBusy(`pkg-${pkg.id}`);
    setToast(null);
    try {
      const { ok, data } = await postJson("book.php", {
        package_id: pkg.id,
        travel_date: travelDate,
        people,
      });
      if (ok) {
        setToast({
          text: `Booked "${pkg.name}" for ${people} ${
            people > 1 ? "people" : "person"
          } on ${travelDate}. Total ${money(data.total)} ETB. Open "My Bookings" to pay.`,
        });
        loadBookings();
      } else {
        setToast({ error: true, text: data.error || "Booking failed." });
      }
    } catch {
      setToast({ error: true, text: "Cannot reach the server." });
    }
    setBusy(null);
  };

  const pay = async (booking) => {
    const method = methods[booking.id];
    if (!method) {
      setToast({ error: true, text: "Choose a payment method first." });
      return;
    }
    setBusy(`bk-${booking.id}`);
    setToast(null);
    try {
      const { ok, data } = await postJson("pay.php", {
        booking_id: booking.id,
        method,
      });
      if (ok) {
        setToast({
          text: `Payment of ${money(data.amount)} ETB recorded. Booking confirmed.`,
        });
        loadBookings();
      } else {
        setToast({ error: true, text: data.error || "Payment failed." });
      }
    } catch {
      setToast({ error: true, text: "Cannot reach the server." });
    }
    setBusy(null);
  };

  const cancel = async (booking) => {
    if (!window.confirm("Cancel this booking?")) return;
    setBusy(`bk-${booking.id}`);
    setToast(null);
    try {
      const { ok, data } = await postJson("cancel_booking.php", {
        booking_id: booking.id,
      });
      if (ok) {
        setToast({ text: `Booking #${booking.id} was cancelled.` });
        loadBookings();
      } else {
        setToast({ error: true, text: data.error || "Could not cancel." });
      }
    } catch {
      setToast({ error: true, text: "Cannot reach the server." });
    }
    setBusy(null);
  };

  const photoStyle = (image) =>
    image
      ? {
          backgroundImage: `linear-gradient(rgba(0,0,0,0.25), rgba(0,0,0,0.6)), url(${API}/uploads/${image})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          minHeight: 170,
        }
      : undefined;

  const openTab = (name) => {
    setTab(name);
    setToast(null);
    if (name === "bookings") loadBookings();
  };

  const tabLabel = {
    services: "Services",
    bookings: `My Bookings (${bookings.length})`,
    profile: "Profile",
    contact: "Contact",
  };

  return (
    <div className="svc-page">
      <header className="svc-nav">
        <div className="svc-logo">✦ BAHIR DAR TOURISM</div>
        <div className="svc-user">
          <span>Hello, {user.full_name}</span>
          {user.role === "admin" && onAdmin && (
            <button onClick={onAdmin}>Admin</button>
          )}
          <button onClick={onHome}>Home</button>
          <button onClick={onLogout}>Log out</button>
        </div>
      </header>

      <section className="svc-hero">
        <h1>{titles[tab][0]}</h1>
        <p>{titles[tab][1]}</p>
      </section>

      <div className="svc-tabs">
        {tabs.map((name) => (
          <button
            key={name}
            className={tab === name ? "active" : ""}
            onClick={() => openTab(name)}
          >
            {tabLabel[name]}
          </button>
        ))}
      </div>

      {toast && (
        <div className="svc-toast" style={{ marginTop: 16 }}>
          <div className={toast.error ? "err" : ""}>{toast.text}</div>
        </div>
      )}

      {tab === "profile" && <Profile />}
      {tab === "contact" && <Contact user={user} />}

      {tab === "services" && !loading && (
        <div style={{ textAlign: "center", margin: 16 }}>
          <input
            type="search"
            placeholder="Search by name or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", maxWidth: 420, padding: 12, borderRadius: 10 }}
          />
          {shown.length === 0 && <p>No destination found.</p>}
        </div>
      )}

      {tab === "services" &&
        (loading ? (
          <p className="svc-hero">Loading...</p>
        ) : (
          <section className="svc-grid">
            {shown.map((p) => (
              <Tilt tag="article" className="svc-card" key={p.id} max={7}>
                <div className="svc-card-top" style={photoStyle(p.image)}>
                  {p.name}
                </div>
                <div className="svc-card-body">
                  <p className="svc-loc">{p.location}</p>
                  <p className="svc-desc">{p.description}</p>

                  {p.packages.length === 0 && (
                    <p className="svc-empty">No packages available yet.</p>
                  )}

                  <Reviews destinationId={p.id} user={user} />

                  {p.packages.map((k) => {
                    const f = forms[k.id] || {};
                    const total = money(Number(k.price) * Number(f.people || 1));
                    return (
                      <div key={k.id}>
                        <div className="svc-pkg">
                          <div>
                            <b>{k.name}</b>
                            <small>
                              {k.price} ETB per person · {k.days} day
                              {k.days > 1 ? "s" : ""}
                            </small>
                          </div>
                          <button
                            disabled={busy === `pkg-${k.id}`}
                            onClick={() => book(k)}
                          >
                            {busy === `pkg-${k.id}` ? "..." : "Book"}
                          </button>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            flexWrap: "wrap",
                            alignItems: "center",
                            margin: "6px 0 14px",
                          }}
                        >
                          <input
                            type="date"
                            min={today()}
                            value={f.date || ""}
                            onChange={(e) => setForm(k.id, { date: e.target.value })}
                            aria-label="Travel date"
                          />
                          <input
                            type="number"
                            min="1"
                            max="20"
                            style={{ width: 70 }}
                            value={f.people || 1}
                            onChange={(e) => setForm(k.id, { people: e.target.value })}
                            aria-label="Number of people"
                          />
                          <small>people · Total {total} ETB</small>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Tilt>
            ))}
          </section>
        ))}

      {tab === "bookings" && (
        <section className="bk-list">
          {bookings.length === 0 && (
            <p className="svc-empty">
              You have no bookings yet. Open "Services" and book a package.
            </p>
          )}

          {bookings.map((b) => {
            const paid = b.payment_status === "paid";
            const cancelled = b.status === "cancelled";
            return (
              <div className="bk-card" key={b.id}>
                <div>
                  <h3>
                    {b.package_name} · {b.destination}
                  </h3>
                  <p>
                    <span
                      className={`bk-badge ${paid ? "ok" : ""}`}
                      style={
                        cancelled
                          ? { background: "#fee2e2", color: "#991b1b" }
                          : undefined
                      }
                    >
                      {cancelled ? "Cancelled" : paid ? "Paid" : "Unpaid"}
                    </span>
                    Booking #{b.id} · {b.status}
                  </p>
                  <p>
                    Travel date: <b>{b.travel_date || "not set"}</b> ·{" "}
                    {b.people} {b.people > 1 ? "people" : "person"} · Total{" "}
                    <b>{money(b.total)} ETB</b>
                  </p>
                </div>

                {!paid && !cancelled && (
                  <div className="bk-pay">
                    <select
                      value={methods[b.id] || ""}
                      onChange={(e) =>
                        setMethods({ ...methods, [b.id]: e.target.value })
                      }
                    >
                      <option value="">Payment method</option>
                      <option value="cash">Cash</option>
                      <option value="telebirr">Telebirr</option>
                      <option value="bank">Bank transfer</option>
                    </select>
                    <button disabled={busy === `bk-${b.id}`} onClick={() => pay(b)}>
                      {busy === `bk-${b.id}` ? "..." : `Pay ${money(b.total)} ETB`}
                    </button>
                    <button
                      style={{ background: "#b91c1c" }}
                      disabled={busy === `bk-${b.id}`}
                      onClick={() => cancel(b)}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}