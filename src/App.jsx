import { useEffect, useRef, useState } from "react";
import "./App.css";
import TourismScene from "./components/TourismScene";
import LakeTanaMap from "./LakeTanaMap";
import Auth from "./Auth";
import Services from "./Services";
import Admin from "./Admin";
import Tilt from "./Tilt";
import "./effects.css";

const API = "http://localhost:8000";

const WORDS = ["Explore", "Discover", "Enjoy", "Experience"];

const destinations = [
  {
    name: "Lake Tana",
    category: "Nature & Adventure",
    image:
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1000",
    description:
      "Discover Ethiopia's largest lake, beautiful islands, historic monasteries and amazing scenery.",
  },
  {
    name: "Blue Nile Falls",
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=1000",
    description:
      "Experience the magnificent Tis Abay waterfall and its surrounding natural beauty.",
  },
  {
    name: "Bahir Dar City",
    category: "Culture & History",
    image:
      "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1000",
    description:
      "Explore the beautiful lakeside city, local culture, markets and welcoming atmosphere.",
  },
];

function useTyping(words) {
  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = words[index];

    const delay =
      !deleting && text === word
        ? 1400
        : deleting && text === ""
          ? 300
          : deleting
            ? 60
            : 110;

    const timer = window.setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex((current) => (current + 1) % words.length);
      } else {
        setText(
          deleting
            ? word.slice(0, text.length - 1)
            : word.slice(0, text.length + 1)
        );
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [text, deleting, index, words]);

  return text;
}

function Counter({ label, target }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / 1400, 1);
      setValue(Math.round(target * progress));
      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      }
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [target]);

  return (
    <div>
      <h3>{value}</h3>
      <p>{label}</p>
    </div>
  );
}

// Big greeting that types, erases and types the next message.
function Welcome({ name }) {
  const messages = [
    `Welcome, ${name}`,
    `Hello, welcome to visit this site, ${name}`,
    "Explore Lake Tana",
    "Visit Blue Nile Falls",
  ];
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const message = messages[index];

  useEffect(() => {
    const full = !deleting && length === message.length;
    const timer = setTimeout(
      () => {
        if (full) {
          setDeleting(true);
        } else if (deleting && length === 0) {
          setDeleting(false);
          setIndex((index + 1) % messages.length);
        } else {
          setLength(length + (deleting ? -1 : 1));
        }
      },
      full ? 1500 : deleting ? 50 : 110
    );
    return () => clearTimeout(timer);
  }, [length, deleting, index, message]);

  return (
    <h1
      style={{
        margin: 0,
        padding: "28px 16px",
        minHeight: "2.4em",
        textAlign: "center",
        fontSize: "clamp(36px, 7vw, 72px)",
        color: "#5eead4",
        background: "#0b3a47",
      }}
    >
      {message.slice(0, length)}
      <span style={{ animation: "welcome-blink 0.8s step-end infinite" }}>
        |
      </span>{" "}
      <span
        style={{
          display: "inline-block",
          animation: "welcome-wave 1.5s infinite",
        }}
      >
        👋
      </span>
      <style>{`
        @keyframes welcome-blink { 50% { opacity: 0; } }
        @keyframes welcome-wave {
          0%, 60%, 100% { transform: rotate(0deg); }
          15%, 45% { transform: rotate(20deg); }
          30% { transform: rotate(-10deg); }
        }
      `}</style>
    </h1>
  );
}

// Style for the floating "My receipts" and "Check Ticket" buttons.
const floatingButton = {
  position: "fixed",
  right: 20,
  bottom: 20,
  zIndex: 1000,
  padding: "14px 24px",
  borderRadius: 999,
  background: "#0f766e",
  color: "#fff",
  fontWeight: 700,
  textDecoration: "none",
  boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
};

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("home");
  const [stats, setStats] = useState({ places: 0, packages: 0, photos: 0 });
  const typed = useTyping(WORDS);
  const barRef = useRef(null);

  // Check logged-in user
  useEffect(() => {
    fetch(`${API}/me.php`, { credentials: "include" })
      .then((response) => {
        if (!response.ok) throw new Error("Session request failed");
        return response.json();
      })
      .then((currentUser) => {
        if (currentUser && currentUser.id) {
          setUser(currentUser);
          setPage("services");
        }
      })
      .catch(() => {
        // Visitors can still view the public home page.
      });
  }, []);

  // Load destination statistics
  useEffect(() => {
    fetch(`${API}/destinations.php`)
      .then((response) => {
        if (!response.ok) throw new Error("Destinations request failed");
        return response.json();
      })
      .then((rows) => {
        if (!Array.isArray(rows)) return;

        const places = new Set();
        const packages = new Set();
        const photos = new Set();

        rows.forEach((row) => {
          if (row.id !== undefined && row.id !== null) places.add(row.id);
          if (row.package_id) packages.add(row.package_id);
          if (row.id && row.image) photos.add(row.id);
        });

        setStats({
          places: places.size,
          packages: packages.size,
          photos: photos.size,
        });
      })
      .catch(() => {
        // Keep default counters if the API is unavailable.
      });
  }, []);

  // Scroll progress
  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement;
      const maxScroll = root.scrollHeight - root.clientHeight;
      const progress = maxScroll > 0 ? root.scrollTop / maxScroll : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll reveal animations
  useEffect(() => {
    if (page !== "home" || !("IntersectionObserver" in window)) return;

    const elements = document.querySelectorAll(
      ".intro-section, .destinations, .map-section, .about, .footer"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [page]);

  // Login
  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
    setPage("services");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Logout
  const handleLogout = () => {
    fetch(`${API}/logout.php`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});

    setUser(null);
    setPage("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Login page
  if (page === "login") {
    return <Auth onLogin={handleLogin} onBack={() => setPage("home")} />;
  }

  // Admin page (admins only), with the Check Ticket button
  if (page === "admin" && user?.role === "admin") {
    return (
      <>
        <Admin
          user={user}
          onBack={() => setPage("services")}
          onLogout={handleLogout}
        />

        <a
          href={`${API}/verify.php`}
          target="_blank"
          rel="noreferrer"
          style={floatingButton}
        >
          Check Ticket
        </a>
      </>
    );
  }

  // Services page, with the big greeting and receipts button
  if (user && (page === "services" || page === "admin")) {
    return (
      <>
        <Welcome name={user.full_name} />

        <Services
          user={user}
          onLogout={handleLogout}
          onHome={() => setPage("home")}
          onAdmin={() => {
            if (user.role === "admin") setPage("admin");
          }}
        />

        <a
          href={`${API}/receipt.php`}
          target="_blank"
          rel="noreferrer"
          style={floatingButton}
        >
          My receipts
        </a>
      </>
    );
  }

  // Public home page
  return (
    <div className="website">
      <style>{`
        .typed-word {
          display: inline-block;
          min-width: 1ch;
          border-right: 3px solid currentColor;
          padding-right: 6px;
          margin-right: 8px;
          animation: typed-blink 0.8s step-end infinite;
        }
        @keyframes typed-blink {
          50% { border-color: transparent; }
        }
      `}</style>

      <div className="scroll-progress" ref={barRef}></div>

      {/* NAVIGATION */}
      <header className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon">✦</span>
          <span>
            BAHIR <strong>DAR</strong>
            <small>TOURISM</small>
          </span>
        </a>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#destinations">Destinations</a>
          <a href="#map">Explore Map</a>
          <a href="#about">About</a>
        </nav>

        {user ? (
          <a
            href="#services"
            className="login-btn"
            onClick={(event) => {
              event.preventDefault();
              setPage("services");
            }}
          >
            My Services
          </a>
        ) : (
          <a
            href="#login"
            className="login-btn"
            onClick={(event) => {
              event.preventDefault();
              setPage("login");
            }}
          >
            Login
          </a>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-overlay"></div>

          <div className="hero-content">
            <p className="hero-label">DISCOVER THE BEAUTY OF ETHIOPIA</p>

            <h1>
              <span className="typed-word">{typed}</span>
              {" the "}
              <span>Beauty of Bahir Dar</span>
            </h1>

            <p className="hero-description">
              Discover Lake Tana, the magnificent Blue Nile Falls, historic
              attractions and unforgettable tourism experiences.
            </p>

            <div className="hero-buttons">
              <a href="#destinations" className="primary-btn">
                Explore Destinations →
              </a>
              <a href="#about" className="secondary-btn">
                Discover More
              </a>
            </div>

            <div className="hero-stats">
              <Counter label="Destinations" target={stats.places} />
              <Counter label="Tour packages" target={stats.packages} />
              <Counter label="With photos" target={stats.photos} />
            </div>
          </div>

          {/* 3D SCENE */}
          <div className="hero-3d">
            <div className="scene-label">
              <span className="live-dot"></span>
              INTERACTIVE 3D EXPERIENCE
            </div>
            <TourismScene />
          </div>

          <a href="#destinations" className="scroll-indicator">
            <span>SCROLL TO EXPLORE</span>
            <span className="scroll-arrow">↓</span>
          </a>
        </section>

        {/* INTRODUCTION */}
        <section className="intro-section">
          <div className="section-heading">
            <p className="section-label">WELCOME TO BAHIR DAR</p>
            <h2>
              Where Nature Meets
              <span> Culture and Adventure</span>
            </h2>
            <p>
              Bahir Dar is one of Ethiopia's most beautiful destinations.
              Explore unforgettable landscapes, cultural heritage and exciting
              experiences.
            </p>
          </div>
        </section>

        {/* DESTINATIONS */}
        <section className="destinations" id="destinations">
          <div className="section-top">
            <div>
              <p className="section-label">EXPLORE THE REGION</p>
              <h2>
                Popular <span>Destinations</span>
              </h2>
            </div>
            <p className="section-description">
              Discover attractive places around Bahir Dar.
            </p>
          </div>

          <div className="destination-grid">
            {destinations.map((destination, index) => (
              <Tilt
                tag="article"
                className="destination-card"
                key={destination.name}
              >
                <div className="destination-image">
                  <img
                    src={destination.image}
                    alt={destination.name}
                    loading="lazy"
                  />
                  <span className="destination-number">0{index + 1}</span>
                </div>

                <div className="destination-info">
                  <span className="destination-category">
                    {destination.category}
                  </span>
                  <h3>{destination.name}</h3>
                  <p>{destination.description}</p>
                  <a href="#map" className="destination-link">
                    Explore Location →
                  </a>
                </div>
              </Tilt>
            ))}
          </div>
        </section>

        {/* MAP */}
        <section className="map-section" id="map">
          <div className="map-heading">
            <p className="section-label">FIND YOUR NEXT ADVENTURE</p>
            <h2>
              Explore Bahir Dar <span>On the Map</span>
            </h2>
            <p>Discover locations around Lake Tana and Bahir Dar.</p>
          </div>

          <div className="map-container">
            <LakeTanaMap />
          </div>
        </section>

        {/* ABOUT */}
        <section className="about" id="about">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200"
              alt="Beautiful natural landscape"
              loading="lazy"
            />
          </div>

          <div className="about-content">
            <p className="section-label">ABOUT OUR PLATFORM</p>
            <h2>
              Discover More.
              <span> Travel Better.</span>
            </h2>
            <p>
              Bahir Dar Tourism Management System helps visitors discover
              tourist destinations, explore locations and learn about
              attractions.
            </p>
            <p>
              Our goal is to make tourism information easier to discover
              through an engaging digital experience.
            </p>
            <a href="#destinations" className="primary-btn">
              Start Exploring →
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h2>BAHIR DAR TOURISM</h2>
            <p>
              Discover the beauty, culture and natural attractions of Bahir
              Dar, Ethiopia.
            </p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#destinations">Destinations</a>
            <a href="#map">Explore Map</a>
            <a href="#about">About</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Bahir Dar Tourism Management System.
            All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;