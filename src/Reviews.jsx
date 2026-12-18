import { useEffect, useState } from "react";
import "./portal.css";

const API = "http://localhost:8000";

export default function Reviews({ destinationId }) {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ count: 0, average: null, items: [] });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = () =>
    fetch(`${API}/reviews.php?destination_id=${destinationId}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinationId]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`${API}/reviews.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination_id: destinationId,
          rating,
          comment,
        }),
      });
      const out = await res.json();
      if (res.ok) {
        setComment("");
        setRating(5);
        setMsg({
          text:
            out.message ||
            "Thank you! Your review will appear after the admin approves it.",
        });
        load();
      } else {
        setMsg({ error: true, text: out.error || "Could not save review." });
      }
    } catch {
      setMsg({ error: true, text: "Cannot reach the server." });
    }
    setSaving(false);
  };

  return (
    <div className="rv-box">
      <button className="rv-toggle" onClick={() => setOpen(!open)}>
        {data.count > 0
          ? `★ ${data.average} (${data.count} review${data.count > 1 ? "s" : ""})`
          : "No reviews yet"}
        {open ? " ▲" : " ▼"}
      </button>

      {open && (
        <div className="rv-panel">
          {data.items.map((r) => (
            <div className="rv-item" key={r.id}>
              <b>{r.full_name}</b>
              <span className="rv-stars">
                {"★".repeat(r.rating)}
                {"☆".repeat(5 - r.rating)}
              </span>
              {r.comment && <p>{r.comment}</p>}
            </div>
          ))}

          <form className="rv-form" onSubmit={submit}>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              <option value={5}>5 - Excellent</option>
              <option value={4}>4 - Very good</option>
              <option value={3}>3 - Good</option>
              <option value={2}>2 - Fair</option>
              <option value={1}>1 - Poor</option>
            </select>
            <textarea
              rows={2}
              maxLength={1000}
              placeholder="Write your review (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Submit review"}
            </button>
            {msg && (
              <small className={msg.error ? "rv-err" : "rv-ok"}>{msg.text}</small>
            )}
          </form>
        </div>
      )}
    </div>
  );
}