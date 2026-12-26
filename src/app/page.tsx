"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownUp, ArrowRight, BusFront, CalendarDays, ChevronDown, Clock3,
  Compass, MapPin, Menu, Navigation, Search, TrainFront, Languages,
  MapPinned, ShieldCheck, Ticket, Wallet, Route, X
} from "lucide-react";

type Mode = "all" | "bus" | "train";
type Place = { name: string; district: string };

const places: Place[] = [
  { name: "Colombo Fort", district: "Colombo" },
  { name: "Batticaloa", district: "Batticaloa" },
  { name: "Kandy", district: "Kandy" },
  { name: "Galle", district: "Galle" },
  { name: "Jaffna", district: "Jaffna" },
  { name: "Trincomalee", district: "Trincomalee" },
  { name: "Anuradhapura", district: "Anuradhapura" },
  { name: "Badulla", district: "Badulla" },
  { name: "Ampara", district: "Ampara" },
  { name: "Kalmunai", district: "Ampara" },
  { name: "Matara", district: "Matara" },
  { name: "Negombo", district: "Gampaha" },
  { name: "Kurunegala", district: "Kurunegala" },
  { name: "Polonnaruwa", district: "Polonnaruwa" },
  { name: "Ratnapura", district: "Ratnapura" },
  { name: "Nuwara Eliya", district: "Nuwara Eliya" }
];

const popular = [
  { from: "Colombo Fort", to: "Kandy", label: "Hill Country" },
  { from: "Colombo Fort", to: "Galle", label: "Southern Coast" },
  { from: "Colombo Fort", to: "Jaffna", label: "Northern Line" },
  { from: "Batticaloa", to: "Colombo Fort", label: "Eastern Province" }
];

function LocationInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (value: string) => void; placeholder: string;
}) {
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => places.filter(p =>
    (p.name + " " + p.district).toLowerCase().includes(value.toLowerCase())
  ).slice(0, 6), [value]);

  return (
    <div className="location-field">
      <label>{label}</label>
      <div className="input-wrap">
        <MapPin size={18} aria-hidden="true" />
        <input
          value={value}
          placeholder={placeholder}
          onChange={e => { onChange(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          aria-label={label}
          autoComplete="off"
        />
      </div>
      {open && value.length > 0 && matches.length > 0 && (
        <div className="suggestions">
          {matches.map(place => (
            <button type="button" key={place.name} onMouseDown={() => { onChange(place.name); setOpen(false); }}>
              <MapPin size={15} /><span>{place.name}<small>{place.district} District</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [from, setFrom] = useState("Colombo Fort");
  const [to, setTo] = useState("Kandy");
  const [mode, setMode] = useState<Mode>("all");
  const [date, setDate] = useState("");
  const [language, setLanguage] = useState("English");
  const [notice, setNotice] = useState("");

  function swapLocations() {
    setFrom(to);
    setTo(from);
  }

  function searchJourney(e: React.FormEvent) {
    e.preventDefault();
    if (!from.trim() || !to.trim()) {
      setNotice("Please enter both your starting point and destination.");
      return;
    }
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setNotice("Choose two different locations to plan your journey.");
      return;
    }
    setNotice("Journey search interface is ready. Verified nationwide timetable data will be connected in the next development stage.");
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" /> Your journey across Sri Lanka starts here
        <span className="announcement-right">Nationwide transport discovery <ArrowRight size={13} /></span>
      </div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="Go Lanka home">
          <span className="brand-mark"><Route size={24} strokeWidth={2.5} /></span>
          <span className="brand-text">go<span>lanka</span><small>TRANSPORT FINDER</small></span>
        </a>
        <nav className="desktop-nav">
          <a className="active" href="#planner">Journey planner</a>
          <a href="#how-it-works">How it works</a>
          <a href="#destinations">Destinations</a>
          <a href="#about">About</a>
        </nav>
        <div className="header-actions">
          <button className="language-button" onClick={() => setLanguage(language === "English" ? "தமிழ்" : language === "தமிழ்" ? "සිංහල" : "English")}>
            <Languages size={16} /> {language} <ChevronDown size={14} />
          </button>
          <a className="header-cta" href="#planner">Plan a journey <ArrowRight size={15} /></a>
          <button className="mobile-menu" aria-label="Open menu"><Menu /></button>
        </div>
      </header>

      <section className="hero" id="planner">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="eyebrow"><span /> SRI LANKA, CONNECTED</div>
          <h1>Every journey.<br /><em>One platform.</em></h1>
          <p className="hero-copy">Find your way around the island. Explore bus and train journeys, discover connections and travel with more confidence.</p>
          <div className="trust-row">
            <span><ShieldCheck size={16} /> One place to plan</span>
            <span><MapPinned size={16} /> Island-wide coverage</span>
          </div>
        </div>

        <div className="planner-card">
          <div className="planner-heading">
            <div><span className="card-kicker">LET'S GET YOU THERE</span><h2>Where would you like to go?</h2></div>
            <span className="planner-icon"><Compass size={22} /></span>
          </div>
          <form onSubmit={searchJourney}>
            <div className="locations">
              <LocationInput label="FROM" value={from} onChange={setFrom} placeholder="Choose starting point" />
              <button className="swap-button" type="button" onClick={swapLocations} aria-label="Swap origin and destination"><ArrowDownUp size={17} /></button>
              <LocationInput label="TO" value={to} onChange={setTo} placeholder="Where are you going?" />
            </div>
            <div className="form-bottom">
              <div className="date-field">
                <label htmlFor="travel-date">TRAVEL DATE</label>
                <div className="input-wrap"><CalendarDays size={17} /><input id="travel-date" type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={e => setDate(e.target.value)} /></div>
              </div>
              <div className="mode-field">
                <label>TRANSPORT</label>
                <div className="mode-options">
                  <button type="button" className={mode === "all" ? "selected" : ""} onClick={() => setMode("all")}><Compass size={15} /> All</button>
                  <button type="button" className={mode === "bus" ? "selected" : ""} onClick={() => setMode("bus")}><BusFront size={15} /> Bus</button>
                  <button type="button" className={mode === "train" ? "selected" : ""} onClick={() => setMode("train")}><TrainFront size={15} /> Train</button>
                </div>
              </div>
            </div>
            <button className="search-button" type="submit"><Search size={19} /> Find my journey <ArrowRight size={18} /></button>
            {notice && <p className="notice" role="status">{notice}</p>}
          </form>
          <div className="planner-foot"><span><ShieldCheck size={14} /> Timetable information will be clearly labelled</span><span>Free to use</span></div>
        </div>
      </section>

      <section className="quick-stats">
        <div><strong>9</strong><span>Provinces to connect</span></div>
        <i />
        <div><strong>Bus + Rail</strong><span>Multiple transport modes</span></div>
        <i />
        <div><strong>3</strong><span>Languages planned</span></div>
        <i />
        <div><strong>1</strong><span>Simple journey planner</span></div>
      </section>

      <section className="destinations section-shell" id="destinations">
        <div className="section-heading">
          <div><span className="section-kicker">GET INSPIRED</span><h2>Popular journeys</h2><p>Start with a familiar route and explore the island from there.</p></div>
          <a href="#planner">Plan your own <ArrowRight size={16} /></a>
        </div>
        <div className="destination-grid">
          {popular.map((item, index) => (
            <button className="destination-card" key={item.to} onClick={() => { setFrom(item.from); setTo(item.to); document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" }); }}>
              <div className={"destination-art art-" + index}><span>{item.label}</span><div className="route-illustration"><span /><i /><span /></div></div>
              <div className="destination-info"><div><small>FROM</small><strong>{item.from}</strong></div><ArrowRight size={17} /><div><small>TO</small><strong>{item.to}</strong></div></div>
              <div className="destination-footer">Explore journey <ArrowRight size={14} /></div>
            </button>
          ))}
        </div>
      </section>

      <section className="features" id="how-it-works">
        <div className="section-shell">
          <div className="section-heading centered"><div><span className="section-kicker">TRAVEL, MADE CLEARER</span><h2>Everything you need for the journey</h2><p>A simpler way to discover public transport across Sri Lanka.</p></div></div>
          <div className="feature-grid">
            <article><span className="feature-icon green"><BusFront /></span><h3>Find bus routes</h3><p>Explore bus services and route information between towns and cities.</p></article>
            <article><span className="feature-icon blue"><TrainFront /></span><h3>Explore train travel</h3><p>Discover railway stations, services and possible rail connections.</p></article>
            <article><span className="feature-icon amber"><Route /></span><h3>Plan connections</h3><p>Bring bus and train legs together to understand a complete journey.</p></article>
            <article><span className="feature-icon purple"><Wallet /></span><h3>Understand the cost</h3><p>See fare information where reliable, up-to-date data is available.</p></article>
          </div>
        </div>
      </section>

      <section className="map-promo section-shell" id="about">
        <div className="map-copy"><span className="section-kicker">THE ISLAND AT A GLANCE</span><h2>Closer connections.<br /><em>Clearer journeys.</em></h2><p>Go Lanka is being built to bring Sri Lanka's public transport information together in one useful place — from local bus stops to long-distance rail connections.</p><a href="#planner">Start planning <ArrowRight size={16} /></a></div>
        <div className="map-panel"><div className="map-grid" /><div className="map-label label-north">JAFFNA</div><div className="map-label label-east">TRINCOMALEE</div><div className="map-label label-west">COLOMBO</div><div className="map-label label-south">GALLE</div><div className="island-shape"><div className="island-route route-one" /><div className="island-route route-two" /><div className="island-route route-three" /><span className="map-pin pin-one" /><span className="map-pin pin-two" /><span className="map-pin pin-three" /><span className="map-pin pin-four" /></div><div className="map-caption"><span className="live-dot" /> Nationwide coverage vision <small>Route data being assembled</small></div></div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><Route size={22} /></span><span className="brand-text">go<span>lanka</span><small>TRANSPORT FINDER</small></span></a>
        <p>Every journey. One platform.</p>
        <span>© {new Date().getFullYear()} Go Lanka Transport Finder</span>
      </footer>
    </main>
  );
}
