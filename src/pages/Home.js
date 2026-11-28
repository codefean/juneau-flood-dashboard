import React, { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "./Home.css";
import HeroLakeMap from "./HeroLakeMap";

// Files in /public, wherever the site is hosted (e.g. a GitHub Pages sub-path)
const PUBLIC = process.env.PUBLIC_URL || "";

// Hero backdrop: a still 3D Mapbox view of Suicide Basin
const HERO_VIEW = { name: "Suicide Basin", orbitCenter: [-134.49752, 58.45798], link: "/suicide-basin" };

const images = [
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/home_video.mp4",
    title: "August 23rd 2023 - 14.97 ft Mendenhall Lake Level",
    description: "Credit: Sam Nolan",
  },
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/flood_image1.png",
    title: "August 3rd 2024 - 15.99 ft Mendenhall Lake Level",
    description: "Credit: Alaska National Guard",
  },
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/flood_image2.png",
    title: "August 3rd 2024 - 15.99 ft Mendenhall Lake Level",
    description: "Credit: Alaska National Guard",
  },
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/flood_image3.png",
    title: "August 3rd 2024 - 15.99 ft Mendenhall Lake Level",
    description: "Credit: Alaska National Guard",
  },
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/2025_impacts1.png",
    title: "August 13th 2025 - 16.67 ft Mendenhall Lake Level",
    description: "Credit: City and Borough of Juneau",
  },
  {
    src: "https://juneauflood-basin-images.s3.us-west-2.amazonaws.com/flood-impacts/2025_impacts2.png",
    title: "August 13th, 2025 - 16.67 ft Mendenhall Lake Level",
    description: "Credit: City and Borough of Juneau",
  },
];

const cardData = [
  {
    title: "Flood Maps",
    link: "/flood-map",
    image: `${PUBLIC}/images/flood-map.jpg`,
    description:
      "View the glacial flood zone at various lake levels, with or without HESCO barriers",
  },
  {
    title: "Flood Forecasting",
    link: "/flood-forecast",
    image: `${PUBLIC}/images/flood-forecast.jpg`,
    description:
      "Flood forecasts based on Suicide Basin & Mendenhall Lake water levels",
  },
  {
    title: "Flood Events",
    link: "/flood-events",
    image: `${PUBLIC}/images/flood-events.jpg`,
    description:
      "Historical data from outburst floods, including peak water level and streamflow",
  },
  {
    title: "Suicide Basin",
    link: "/suicide-basin",
    image: `${PUBLIC}/images/suicide-basin.jpg`,
    description:
      "Learn how Suicide Basin was formed and how it releases outburst floods",
  },
];

const faqData = [
  {
    question: "What are glacial lake outburst floods (GLOFs)?",
    answer:
      "Glacial lake outburst floods (GLOFs) happen when ice-dammed or moraine-dammed lakes release large volumes of water to downstream river systems.",
  },
  {
    question: "Why are GLOFs occurring annually in Suicide Basin?",
    answer:
      "Mendenhall Glacier acts as a dam that impounds melt water in Suicide Basin. Each summer, water fills the basin until it can lift the glacier and find a drainage channel underneath to flow into Mendenhall Lake. The release of water from Suicide Basin can cause flooding downstream in Mendenhall Lake and Mendenhall River.",
  },
  {
    question:
      "How does 1 ft of additional water level in Mendenhall Lake increase the level of flood waters downstream in Mendenhall Valley?",
    answer:
      "Changes in the water level in Mendenhall Lake are not equivalent to the changes in the level of flood waters downstream. Moderate increases in the water level in Mendenhall Lake can dramatically increase the volume of water flowing in Mendenhall River. For example, in the 2023 outburst flood, the water level in Mendenhall Lake peaked at 15 ft, which resulted in a streamflow of 34,200 cubic feet per second (cfs) in Mendenhall River. In 2024, the lake level peaked at 16 ft during the flood, which resulted in a streamflow of 42,700 cfs. Thus, the increase in lake level from 15 ft to 16 ft caused streamflow to increase by 25%. This substantial increase in streamflow is why the 1 ft increase in lake level caused the flood water peak in the valley to increase by multiple feet in 2024.",
  },
  {
    question:
      "How long does it take the water from Suicide Basin to reach Mendenhall Valley?",
    answer:
      "Once water starts flowing out of Suicide Basin underneath Mendenhall Glacier, it takes around 40 hours for the flood peak to reach Mendenhall Valley.",
  },
  {
    question:
      "How will the recession of Mendenhall Glacier affect glacial lake outburst floods from Suicide Basin?",
    answer:
      "The thinning and retreat of Mendenhall Glacier will decrease the threat of outburst floods from Suicide Basin in coming decades. Suicide Basin will no longer be capable of producing outburst floods once the glacier retreats above the opening of the basin. In the meantime, it is possible that the basin will expand outward into the Mendenhall Glacier, increasing its water holding capacity for a period of years before it eventually decreases and disappears.",
  },
  {
    question: "How long will the GLOFs occur at Mendenhall glacier?",
    answer:
      "GLOFs will continue to occur as long as Mendenhall Glacier has enough ice to form a dam at the entrance to Suicide Basin. Based on current rates of thinning and retreat it is likely that the Mendenhall Glacier will retreat up to Suicide Basin in the next 25-35 years. It is also possible that new ice-marginal basins could form higher up Mendenhall Glacier in the future.",
  },
  {
    question: "What are the scenarios for a flood release from Suicide Basin?",
    answer: (
      <>
        <p>
          There are three primary scenarios describing how much water drains
          from the glacier-dammed lake during a Glacial Lake Outburst Flood
          (GLOF):
        </p>
        <ol>
          <li>
            <strong>Full Volume Release</strong>: All water in the lake drains
            in a single event, even if the lake wasn’t at full capacity
            beforehand.
          </li>
          <li>
            <strong>Full Basin Release</strong>: The lake was at full capacity
            (equal to the dam height) and then drained almost completely.
          </li>
          <li>
            <strong>Partial Basin Release</strong>: Only part of the water
            drains during the flood; a significant volume remains in the lake
            afterward.
          </li>
        </ol>
      </>
    ),
  },
  {
    question:
      "How much does the water level in Mendenhall Lake change during a GLOF?",
    answer: (
      <>
        <p>
          Large outburst floods such as the August, 2024 event can raise the
          water level in Mendenhall Lake by 10 ft or more in the course of a few
          days. During smaller GLOFs, such as the July 2015 event, the rise in
          the lake level can be much smaller (~2 ft).
        </p>
      </>
    ),
  },
];

const resourceLinks = [
  {
    title: "City & Borough of Juneau",
    url: "https://juneau.org/emergency/emergency-flood-response",
    color: "#30964b",
  },
  {
    title: "National Weather Service",
    url: "https://www.weather.gov/safety/flood",
    color: "#1f77b4",
  },
  {
    title: "State of Alaska",
    url: "https://ready.alaska.gov/Flood",
    color: "#9467bd",
  },
    {
    title: "Juneau Flood Solutions Advocates",
    url: "https://www.juneaufsa.org/",
    color: "#bd6782",
  },
];

const educationLinks = [
  {
    title: "Story Map: Understand the Mendenhall GLOF",
    url: "https://storymaps.arcgis.com/stories/72cef125bbfa4f989356bf9350cd5d63",
    color: "#1f77b4",
  },
  {
    title: "Story Map: How Suicide Basin is Monitored",
    url: "https://storymaps.arcgis.com/stories/2ad8631c1abb4dfab3ec92b34f27ba8c",
    color: "#1f77b4",
  },
  {
    title: "2024 Suicide Basin Flood Report",
    url: "https://www.weather.gov/media/ajk/suicideBasin/08_2024%20-%20Mendenhall%20River%20Flooding.pdf",
    color: "#1f77b4",
  },
    {
    title: "2025 Suicide Basin Flood Report",
    url: "https://www.weather.gov/media/ajk/suicideBasin/08_2025%20-%20NWS%20Summary%20-%20Mendenhall%20River%20Flooding.pdf",
    color: "#1f77b4",
  },
];

const Arrow = ({ dir, onClick }) => (
  <button
    type="button"
    className={`impact-arrow impact-arrow-${dir}`}
    onClick={onClick}
    aria-label={dir === "next" ? "Next photo" : "Previous photo"}
  >
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {dir === "next" ? <path d="M9 6l6 6-6 6" /> : <path d="M15 6l-6 6 6 6" />}
    </svg>
  </button>
);

const Chevron = () => (
  <svg className="faq-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

const ArrowRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

// Only the video on the visible slide plays (the slider keeps hidden copies of slides for looping).
// People who ask their device for reduced motion get the video paused, with its play button.
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const syncSlideVideos = (root) => {
  if (!root) return;
  root.querySelectorAll(".slick-slide video").forEach((video) => {
    const visible = video.closest(".slick-slide").classList.contains("slick-active");
    if (visible && !prefersReducedMotion()) {
      video.play().catch(() => {}); // the browser may still refuse; the controls stay available
    } else {
      video.pause();
    }
  });
};

const sliderSettings = {
  dots: true,
  infinite: true,
  speed: 400,
  slidesToShow: 1,
  slidesToScroll: 1,
  adaptiveHeight: false,
  nextArrow: <Arrow dir="next" />,
  prevArrow: <Arrow dir="prev" />,
};

const Home = () => {
  const impactRef = useRef(null);

  // Start the video once the slider is on the page
  useEffect(() => {
    const timer = setTimeout(() => syncSlideVideos(impactRef.current), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="home">
      {/* ---------- Hero ---------- */}
      <section className="home-hero">
        <HeroLakeMap lake={HERO_VIEW} />
        <div className="home-hero-shade" aria-hidden="true" />
        <div className="home-hero-fade" aria-hidden="true" />

        <div className="container home-hero-content">
          <span className="eyebrow">Glacial lake outburst floods · Juneau, Alaska</span>
          <h1>Understanding Juneau Glacial Floods</h1>
          <p>
            Explore flood maps for the Mendenhall Valley, forecasts based on Suicide Basin and Mendenhall Lake,
            and the history of outburst floods since 2011.
          </p>
          <div className="home-hero-actions">
            <NavLink to="/flood-map" className="btn btn-primary">
              Open the flood maps <ArrowRight />
            </NavLink>
            <NavLink to="/flood-forecast" className="btn btn-ghost">
              Flood forecasting
            </NavLink>
          </div>
        </div>

        <NavLink to={HERO_VIEW.link} className="home-hero-key">
          <span className="home-hero-key-label">Shown</span>
          <span className="home-hero-key-name">{HERO_VIEW.name}</span>
          <span aria-hidden="true">→</span>
        </NavLink>
      </section>

      {/* ---------- Explore cards ---------- */}
      <section className="container home-explore">
        <h2 className="section-title home-section-title">Explore the dashboard</h2>
        <div className="home-cards">
          {cardData.map((card) => (
            <NavLink to={card.link} key={card.title} className="home-card">
              <img src={card.image} alt="" className="home-card-img" loading="lazy" />
              <span className="home-card-body">
                <span className="home-card-title">{card.title}</span>
                <span className="home-card-desc">{card.description}</span>
                <span className="home-card-cta">
                  Open <span aria-hidden="true">→</span>
                </span>
              </span>
            </NavLink>
          ))}
        </div>
      </section>

      {/* ---------- Safety notice ---------- */}
      <section className="container home-notice-wrap">
        <details className="home-notice">
          <summary className="home-notice-summary">
            <span className="home-notice-label">Planning tool, not real-time</span>
            <span className="home-notice-hint">For current conditions, use CBJ and NWS</span>
            <svg className="home-notice-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <div className="home-notice-body">
            <p>
              This dashboard is for planning purposes and is not updated with real-time flood status. For current
              conditions, preparedness information and evacuation maps, use the City and Borough of Juneau and
              National Weather Service pages.
            </p>
            <div className="home-notice-actions">
              <a href="https://juneau.org/emergency/emergency-flood-response" target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                CBJ flood information
              </a>
              <a href="https://www.weather.gov/ajk/suicideBasin" target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                NWS monitoring page
              </a>
            </div>
          </div>
        </details>
      </section>

      {/* ---------- Flood impacts ---------- */}
      <section className="container home-impacts">
        <h2 className="section-title home-section-title">Flood impacts</h2>
        <div className="impact-slider" ref={impactRef}>
          <Slider {...sliderSettings} afterChange={() => syncSlideVideos(impactRef.current)}>
            {images.map((item) => (
              <figure key={item.src} className="impact-slide">
                {item.src.endsWith(".mp4") ? (
                  <video className="impact-media" src={item.src} controls muted loop playsInline preload="auto" />
                ) : (
                  <img src={item.src} alt={item.title} className="impact-media" loading="lazy" />
                )}
                <figcaption className="impact-caption">
                  <span className="impact-caption-title">{item.title}</span>
                  {item.description && <span className="impact-caption-credit">{item.description}</span>}
                </figcaption>
              </figure>
            ))}
          </Slider>
        </div>
      </section>

      {/* ---------- Resources ---------- */}
      <section className="container section home-resources">
        <article className="card home-info-card">
          <h3>Flood safety resources</h3>
          <ul className="resource-list">
            {resourceLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="resource-link">
                  <span>{link.title}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </article>
        <article className="card home-info-card">
          <h3>Educational resources</h3>
          <ul className="resource-list">
            {educationLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" className="resource-link">
                  <span>{link.title}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* ---------- About + FAQ ---------- */}
      <section className="container section home-info">
        <article className="card home-info-card">
          <h3>About this dashboard</h3>
          <p>
            This glacial lake outburst flood (GLOF) dashboard was created and is maintained by the University of
            Alaska Southeast in partnership with the Alaska Climate Adaptation Science Center. It provides an
            interactive view of the{" "}
            <a href="https://juneau.org/engineering-public-works/flood-inundation-maps" target="_blank" rel="noopener noreferrer">
              flood inundation maps
            </a>{" "}
            contracted by the City and Borough of Juneau for the Mendenhall Valley, along with flood forecasting and
            background on how outburst floods from Suicide Basin affect the Juneau area.
          </p>
        </article>

        <article className="card home-info-card home-faq">
          <h3>Frequently asked questions</h3>
          {faqData.map((faq) => (
            <details key={faq.question} className="faq-item">
              <summary>
                <span>{faq.question}</span>
                <Chevron />
              </summary>
              <div className="faq-answer">{faq.answer}</div>
            </details>
          ))}
        </article>
      </section>

      {/* ---------- Contact ---------- */}
      <section className="container section">
        <div className="home-contact">
          <div>
            <h2>Questions or comments?</h2>
            <p>This dashboard is maintained by the University of Alaska Southeast.</p>
          </div>
          <a href="mailto:UAS-GLOF-info@alaska.edu" className="btn btn-primary">
            Email UAS-GLOF-info@alaska.edu
          </a>
        </div>
      </section>
    </div>
  );
};

export default Home;
