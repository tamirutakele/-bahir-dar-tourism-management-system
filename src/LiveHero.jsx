import { useEffect, useState } from "react";

const API = "http://localhost:8000";
const WORDS = ["Explore", "Discover", "Enjoy", "Love"];

// Types and deletes the words one by one.
function useTyping(words) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index];
    let delay = deleting ? 60 : 110;

    if (!deleting && text === word) delay = 1400;
    if (deleting && text === "") delay = 300;

    const timer = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex((index + 1) % words.length);
      } else {
        setText(
          deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1)
        );
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, words]);

  return text;
}

// Counts from 0 up to the target number.
function useCountUp(target, duration = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round(target * progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function Counter({ label, target }) {
  const value = useCountUp(target);
  return (
    <div className="lh-stat">
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export default function LiveHero({ onStart }) {
  const typed = useTyping(WORDS);
  const [stats, setStats] = useState({ places: 0, packages: 0, photos: 0 });

  useEffect(() => {
    fetch(`${API}/destinations.php`)
      .then((r) => r.json())
      .then((rows) => {
        const places = new Map();
        const packages = new Set();
        rows.forEach((r) => {
          places.set(r.id, r.image ? true : places.get(r.id) || false);
          if (r.package_id) packages.add(r.package_id);
        });
        setStats({
          places: places.size,
          packages: packages.size,
          photos: [...places.values()].filter(Boolean).length,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <section className="lh-hero">
      <style>{`
        .lh-hero {
          position: relative;
          overflow: hidden;
          padding: 90px 20px 70px;
          text-align: center;
          color: #fff;
          background: linear-gradient(135deg, #0b3a47 0%, #0f766e 55%, #0e7490 100%);
        }
        .lh-hero::before,
        .lh-hero::after {
          content: "";
          position: absolute;
          border-radius: 50%;
          filter: blur(70px);
          opacity: 0.35;
          animation: lh-float 9s ease-in-out infinite;
        }
        .lh-hero::before {
          width: 320px; height: 320px;
          background: #2dd4bf;
          top: -90px; left: -60px;
        }
        .lh-hero::after {
          width: 280px; height: 280px;
          background: #38bdf8;
          bottom: -90px; right: -40px;
          animation-delay: -4s;
        }
        @keyframes lh-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(28px); }
        }
        .lh-inner {
          position: relative;
          z-index: 1;
          max-width: 860px;
          margin: 0 auto;
          animation: lh-rise 0.9s ease both;
        }
        @keyframes lh-rise {
          from { opacity: 0; transform: translateY(26px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .lh-tag {
          display: inline-block;
          padding: 6px 16px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          border: 1px solid rgba(255, 255, 255, 0.25);
          font-size: 14px;
          letter-spacing: 1px;
          margin-bottom: 20px;
        }
        .lh-hero h1 {
          font-size: clamp(34px, 7vw, 66px);
          line-height: 1.1;
          margin: 0 0 16px;
        }
        .lh-typed {
          color: #5eead4;
          border-right: 3px solid #5eead4;
          padding-right: 6px;
          animation: lh-blink 0.8s step-end infinite;
        }
        @keyframes lh-blink {
          50% { border-color: transparent; }
        }
        .lh-hero p {
          font-size: clamp(16px, 2.4vw, 20px);
          opacity: 0.9;
          margin: 0 auto 30px;
          max-width: 620px;
        }
        .lh-btn {
          border: 0;
          cursor: pointer;
          padding: 14px 34px;
          border-radius: 999px;
          font-size: 17px;
          font-weight: 700;
          color: #0b3a47;
          background: #5eead4;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .lh-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.3);
        }
        .lh-stats {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 16px;
          margin-top: 48px;
        }
        .lh-stat {
          min-width: 150px;
          padding: 18px 22px;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.12);
          border: 1px solid rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(8px);
        }
        .lh-stat b {
          display: block;
          font-size: 36px;
          color: #5eead4;
        }
        .lh-stat span {
          font-size: 14px;
          opacity: 0.9;
        }
      `}</style>

      <div className="lh-inner">
        <span className="lh-tag">✦ WELCOME TO ETHIOPIA</span>
        <h1>
          <span className="lh-typed">{typed}</span>
          <br />
          Bahir Dar
        </h1>
        <p>
          Lake Tana, ancient monasteries and the Blue Nile Falls. Book your tour
          in a few clicks.
        </p>
        {onStart && (
          <button className="lh-btn" onClick={onStart}>
            Start your trip
          </button>
        )}

        <div className="lh-stats">
          <Counter label="Destinations" target={stats.places} />
          <Counter label="Tour packages" target={stats.packages} />
          <Counter label="Destinations with photos" target={stats.photos} />
        </div>
      </div>
    </section>
  );
}