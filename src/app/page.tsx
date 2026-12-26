"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowDownUp, ArrowRight, BusFront, CalendarDays, ChevronDown, Clock3,
  Compass, MapPin, Menu, Navigation, Search, TrainFront, Languages,
  MapPinned, ShieldCheck, Ticket, Wallet, Route, X
} from "lucide-react";

type Mode = "all" | "bus" | "train";
type Place = { name: string; district: string; kind: "town" | "district" };
type RouteStop = { stop_sequence: number; transport_stops: { name_en: string; stop_type: string; is_verified: boolean } | null };
type TransportRoute = {
  id: number; code: string | null; name_en: string;
  transport_mode: "bus" | "train"; route_status: "verified" | "unverified" | "inactive";
  notes: string | null; route_stops: RouteStop[];
  data_sources: { publisher: string; dataset_name: string; source_url: string | null } | null;
};
type JourneyMatch = { route: TransportRoute; stops: string[]; reversed: boolean };

const popular = [
  { from: "Colombo Fort", to: "Kandy", label: "Hill Country" },
  { from: "Colombo Fort", to: "Galle", label: "Southern Coast" },
  { from: "Colombo Fort", to: "Jaffna", label: "Northern Line" },
  { from: "Batticaloa", to: "Colombo Fort", label: "Eastern Province" }
];

function getLocalDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function buildBusBookingUrl(origin: string, destination: string, travelDate: string) {
  const url = new URL("https://sltb.eseat.lk/search");
  url.searchParams.set("type", "1");
  url.searchParams.set("from", origin.trim());
  url.searchParams.set("to", destination.trim());
  url.searchParams.set("from_date", travelDate || getLocalDateString());
  url.searchParams.set("to_date", "");
  return url.toString();
}

function LocationInput({ label, value, onChange, placeholder, places }: {
  label: string; value: string; onChange: (value: string) => void; placeholder: string; places: Place[];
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
              <MapPin size={15} /><span>{place.name}<small>{place.kind === "district" ? "District" : `${place.district} District`}</small></span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mode, setMode] = useState<Mode>("all");
  const [date, setDate] = useState("");
  const [language, setLanguage] = useState("English");
  const [notice, setNotice] = useState("");
  const [journeyMatches, setJourneyMatches] = useState<JourneyMatch[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [connection, setConnection] = useState<"checking" | "connected" | "missing" | "error">("checking");

  useEffect(() => {
    if (!supabase) { setConnection("missing"); return; }
    let active = true;
    async function loadLocations() {
      try {
        const [districtResult, placeResult, routeResult] = await Promise.all([
          supabase!.from("districts").select("name_en").order("name_en"),
          supabase!.from("places").select("name_en, districts(name_en)").eq("is_verified", true).order("name_en"),
          supabase!.from("transport_routes").select("id, code, name_en, transport_mode, route_status, notes, data_sources(publisher, dataset_name, source_url), route_stops(stop_sequence, transport_stops(name_en, stop_type, is_verified))").order("transport_mode").order("name_en")
        ]);
        if (districtResult.error) throw districtResult.error;
        if (placeResult.error) throw placeResult.error;
        if (routeResult.error) throw routeResult.error;
        if (!active) return;
        const districtOptions: Place[] = (districtResult.data ?? []).map(row => ({ name: row.name_en, district: row.name_en, kind: "district" }));
        const townOptions: Place[] = (placeResult.data ?? []).map(row => {
          const relation = row.districts as unknown as { name_en: string } | { name_en: string }[] | null;
          const district = Array.isArray(relation) ? relation[0]?.name_en : relation?.name_en;
          return { name: row.name_en, district: district ?? "Sri Lanka", kind: "town" };
        });
        const merged = [...townOptions, ...districtOptions].filter((item, index, all) => all.findIndex(other => other.name.toLowerCase() === item.name.toLowerCase()) === index);
        setPlaces(merged);
        setRoutes((routeResult.data ?? []) as unknown as TransportRoute[]);
        setConnection("connected");
      } catch (error) {
        console.error("Unable to load transport locations from Supabase", error);
        if (active) setConnection("error");
      }
    }
    loadLocations();
    return () => { active = false; };
  }, []);

  function swapLocations() {
    setFrom(to);
    setTo(from);
  }

  function searchJourney(e: React.FormEvent) {
    e.preventDefault();
    setJourneyMatches([]);
    if (!from.trim() || !to.trim()) {
      setNotice("Please enter both your starting point and destination.");
      return;
    }
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setNotice("Choose two different locations to plan your journey.");
      return;
    }
    if (connection !== "connected") {
      setNotice(connection === "missing" ? "Supabase is not configured. Add the project URL and publishable key to your environment variables." : "The location database is not available right now. Please try again shortly.");
      return;
    }
    const knownNames = new Set(places.map(place => place.name.toLowerCase()));
    if (!knownNames.has(from.trim().toLowerCase()) || !knownNames.has(to.trim().toLowerCase())) {
      setNotice("Choose a location from the database suggestions. Verified town and stop data is still being added.");
      return;
    }

    const matches: JourneyMatch[] = routes
      .filter(route => (mode === "all" || route.transport_mode === mode) && route.route_status !== "inactive")
      .flatMap(route => {
        const ordered = [...(route.route_stops ?? [])].sort((a, b) => a.stop_sequence - b.stop_sequence);
        const names = ordered.map(item => item.transport_stops?.name_en ?? "Stop pending");
        const origin = names.findIndex(name => name.toLowerCase().includes(from.trim().toLowerCase()));
        const destination = names.findIndex(name => name.toLowerCase().includes(to.trim().toLowerCase()));
        if (origin < 0 || destination < 0 || origin === destination) return [];
        const reversed = origin > destination;
        const segment = reversed
          ? names.slice(destination, origin + 1).reverse()
          : names.slice(origin, destination + 1);
        return [{ route, stops: segment, reversed }];
      })
      .sort((a, b) =>
        Number(b.route.route_status === "verified") - Number(a.route.route_status === "verified") ||
        (a.route.transport_mode === "bus" ? -1 : 1)
      );

    setJourneyMatches(matches);
    if (matches.length === 0) {
      setNotice("No route record currently connects these two locations in the selected transport mode.");
    } else {
      const busCount = matches.filter(match => match.route.transport_mode === "bus").length;
      const trainCount = matches.filter(match => match.route.transport_mode === "train").length;
      setNotice(`${matches.length} route record${matches.length === 1 ? "" : "s"} found. ${busCount} bus and ${trainCount} railway record${trainCount === 1 ? "" : "s"}.`);
    }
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
              <LocationInput label="FROM" value={from} onChange={setFrom} placeholder="Choose starting point" places={places} />
              <button className="swap-button" type="button" onClick={swapLocations} aria-label="Swap origin and destination"><ArrowDownUp size={17} /></button>
              <LocationInput label="TO" value={to} onChange={setTo} placeholder="Where are you going?" places={places} />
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
            {journeyMatches.length > 0 && (
              <div className="journey-results" aria-live="polite">
                {journeyMatches.map(({ route, stops, reversed }) => (
                  <article className="journey-result-card" key={route.id}>
                    <div className="journey-result-heading">
                      <span className={`route-mode-icon ${route.transport_mode}`}>
                        {route.transport_mode === "train" ? <TrainFront size={17} /> : <BusFront size={17} />}
                      </span>
                      <div className="journey-result-title">
                        <strong>{route.name_en}</strong>
                        <small>{route.code ? `Route ${route.code} · ` : ""}{reversed ? "Reverse direction recorded" : "Recorded direction"}</small>
                      </div>
                      <span className={`route-status ${route.route_status}`}>
                        {route.route_status === "verified" ? "Verified" : "Needs verification"}
                      </span>
                    </div>
                    <div className="journey-stop-path">
                      {stops.map((stop, index) => (
                        <span className="journey-stop" key={`${route.id}-${index}`}>
                          {index > 0 && <ArrowRight size={13} />}
                          <b>{stop.replace(" Railway Station", "").replace(" Bus Stand", "").replace(" Bus Stop", "")}</b>
                        </span>
                      ))}
                    </div>
                    <div className="journey-result-meta">
                      <span>{route.transport_mode === "train" ? "Rail corridor" : "Bus corridor"} · recorded route, not a confirmed departure</span>
                      {route.data_sources?.source_url && (
                        <a href={route.data_sources.source_url} target="_blank" rel="noreferrer">View source <ArrowRight size={12} /></a>
                      )}
                    </div>
                    <a
                      className="booking-link"
                      href={route.transport_mode === "train"
                        ? "https://seatreservation.railway.gov.lk/mtktwebslr/"
                        : buildBusBookingUrl(from, to, date)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Ticket size={15} />
                      {route.transport_mode === "train" ? "Book train seats" : "Book bus tickets"}
                      <ArrowRight size={14} />
                    </a>
                    <p className="booking-disclaimer">Bus booking opens on SLTB eSeat with your origin, destination and travel date prefilled. Train booking opens on the official railway portal. Confirm service availability and final fare with the provider.</p>
                    {route.route_status !== "verified" && <p className="journey-caution">Current operation, exact boarding points and timetable are not confirmed. Check with the operator before travelling.</p>}
                  </article>
                ))}
              </div>
            )}
          </form>
          <div className="planner-foot"><span><ShieldCheck size={14} /> {connection === "connected" ? `${places.filter(place => place.kind === "district").length} districts loaded from Supabase` : connection === "checking" ? "Connecting to location database…" : connection === "missing" ? "Database configuration required" : "Database connection unavailable"}</span><span>{connection === "connected" ? "Database connected" : "Free to use"}</span></div>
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
          <div><span className="section-kicker">GET INSPIRED</span><h2>Journey ideas</h2><p>Example destinations only. Route availability is not yet verified.</p></div>
          <a href="#planner">Plan your own <ArrowRight size={16} /></a>
        </div>
        <div className="destination-grid">
          {popular.map((item, index) => (
            <button className="destination-card" key={item.to} onClick={() => { setFrom(item.from); setTo(item.to); setNotice("This is an example journey idea, not a verified transport service. Choose database suggestions to check supported locations."); document.getElementById("planner")?.scrollIntoView({ behavior: "smooth" }); }}>
              <div className={"destination-art art-" + index}><span>{item.label}</span><div className="route-illustration"><span /><i /><span /></div></div>
              <div className="destination-info"><div><small>FROM</small><strong>{item.from}</strong></div><ArrowRight size={17} /><div><small>TO</small><strong>{item.to}</strong></div></div>
              <div className="destination-footer">Explore journey <ArrowRight size={14} /></div>
            </button>
          ))}
        </div>
      </section>

      <section className="route-catalog section-shell" id="batticaloa-routes">
        <div className="section-heading">
          <div><span className="section-kicker">FIRST DATA RELEASE</span><h2>Batticaloa transport routes</h2><p>Published route records with their verification status and source notes.</p></div>
          <span className="route-total">{routes.length} route records</span>
        </div>
        {connection === "checking" ? <p className="route-empty">Loading route data…</p> :
          routes.length === 0 ? <p className="route-empty">No route records have been published yet.</p> :
          <div className="route-list">
            {routes.map(route => {
              const orderedStops = [...(route.route_stops ?? [])].sort((a, b) => a.stop_sequence - b.stop_sequence);
              const stopNames = orderedStops.map(item => (item.transport_stops?.name_en ?? "Stop pending")
                .replace(" Railway Station", "")
                .replace(" bus origin (location to confirm)", "")
                .replace(" bus destination (stop to confirm)", "")
                .replace(" bus destination (exact stop to confirm)", ""));
              return <article className="route-card" key={route.id}>
                <div className="route-card-top">
                  <span className={`route-mode-icon ${route.transport_mode}`}>{route.transport_mode === "train" ? <TrainFront size={18} /> : <BusFront size={18} />}</span>
                  <span className={`route-status ${route.route_status}`}>{route.route_status === "verified" ? "Route verified" : route.route_status === "inactive" ? "Inactive" : "Needs verification"}</span>
                </div>
                <h3>{route.name_en}</h3>
                <div className="route-stop-line">{stopNames.map((name, index) => <span key={`${route.id}-${index}`}>{index > 0 && <ArrowRight size={13} />}{name}</span>)}</div>
                {route.notes && <p>{route.notes}</p>}
                {route.data_sources?.source_url && <a className="route-source" href={route.data_sources.source_url} target="_blank" rel="noreferrer">Source: {route.data_sources.publisher} <ArrowRight size={12} /></a>}
              </article>;
            })}
          </div>}
        <div className="route-advisory"><strong>Vakarai:</strong> No direct Batticaloa–Vakarai bus service has been verified in the sources collected. The route data currently reaches Oddaimavadi; confirm any onward local connection before travelling. <strong>Vellaveli:</strong> the Kaluwanchikudy connection is recorded only as historical evidence and is not a confirmed current service.</div>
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
