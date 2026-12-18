import { useState } from "react";

export default function Contact({ user }) {
  const start = { full_name: user.full_name, email: user.email || "", message: "" };
  const [form, setForm] = useState(start);
  const [msg, setMsg] = useState(null);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const send = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:8000/contact.php", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg({ text: "Message sent." });
      setForm({ ...form, message: "" });
    } catch (err) {
      setMsg({ error: true, text: err.message });
    }
  };

  return (
    <section className="ad-wrap">
      {msg && (
        <div className="svc-toast">
          <div className={msg.error ? "err" : ""}>{msg.text}</div>
        </div>
      )}
      <form className="ad-form" onSubmit={send}>
        <h3>Contact us</h3>
        <label>
          Full name
          <input name="full_name" value={form.full_name} onChange={change} required />
        </label>
        <label>
          Email
          <input type="email" name="email" value={form.email} onChange={change} required />
        </label>
        <label>
          Message
          <textarea name="message" rows="5" value={form.message} onChange={change} required />
        </label>
        <button type="submit">Send</button>
      </form>
    </section>
  );
}