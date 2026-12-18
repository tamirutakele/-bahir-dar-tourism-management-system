import { useEffect, useState } from "react";

const URL = "http://localhost:8000/profile.php";
const empty = { current: "", next: "", confirm: "" };

export default function Profile() {
  const [me, setMe] = useState({ full_name: "", email: "" });
  const [pw, setPw] = useState(empty);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const request = async (options) => {
    const res = await fetch(URL, { credentials: "include", ...options });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error || "Request failed.");
    return out;
  };

  useEffect(() => {
    request()
      .then(setMe)
      .catch((e) => setMsg({ error: true, text: e.message }));
  }, []);

  const post = async (body, okText) => {
    setBusy(true);
    setMsg(null);
    try {
      await request({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setMsg({ text: okText });
      setBusy(false);
      return true;
    } catch (e) {
      setMsg({ error: true, text: e.message });
      setBusy(false);
      return false;
    }
  };

  const saveName = (e) => {
    e.preventDefault();
    post({ action: "update_name", full_name: me.full_name }, "Name saved.");
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      setMsg({ error: true, text: "The new passwords do not match." });
      return;
    }
    const ok = await post(
      { action: "change_password", current: pw.current, new: pw.next },
      "Password changed."
    );
    if (ok) setPw(empty);
  };

  const field = (key, label) => (
    <label>
      {label}
      <input
        type="password"
        value={pw[key]}
        minLength={key === "current" ? undefined : 8}
        onChange={(e) => setPw({ ...pw, [key]: e.target.value })}
        required
      />
    </label>
  );

  return (
    <section className="ad-wrap">
      {msg && (
        <div className="svc-toast">
          <div className={msg.error ? "err" : ""}>{msg.text}</div>
        </div>
      )}

      <form className="ad-form" onSubmit={saveName}>
        <h3>Your details</h3>
        <p>Email: {me.email}</p>
        <label>
          Full name
          <input
            value={me.full_name}
            onChange={(e) => setMe({ ...me, full_name: e.target.value })}
            required
          />
        </label>
        <button type="submit" disabled={busy}>Save name</button>
      </form>

      <form className="ad-form" onSubmit={changePassword}>
        <h3>Change password</h3>
        {field("current", "Current password")}
        {field("next", "New password (at least 8 characters)")}
        {field("confirm", "Confirm new password")}
        <button type="submit" disabled={busy}>Change password</button>
      </form>
    </section>
  );
}