import React, { useState } from "react";
import "./feedback.css";

const FORM_ID = "1FAIpQLScpAxn2kehZVgTVavv0DLuR0tRNAMwqEQnGI-NzFGt831lS1A";
const FORM_URL = `https://docs.google.com/forms/d/e/${FORM_ID}/viewform`;
const EMBED_URL = `${FORM_URL}?embedded=true`;
const CONTACT_EMAIL = "UAS-GLOF-info@alaska.edu";

const HELPFUL = [
  ["Something hard to find or understand", "a page, map control or term that didn’t make sense"],
  ["Something that looks wrong", "a reading, date or flood area that doesn’t match what you saw"],
  ["Ideas", "information or tools that would help you prepare for a flood"],
  ["Problems on your phone or computer", "tell us which device and browser you used"],
];

const Feedback = () => {
  const [formLoaded, setFormLoaded] = useState(false);

  return (
    <div className="feedback-page">
      <header className="page-hero">
        <div className="container">
          <span className="eyebrow">Feedback</span>
          <h1>Help us improve the dashboard</h1>
          <p>
            Tell us what works, what’s confusing and what you’d like to see. Responses go to the University of Alaska
            team that builds the Juneau Glacial Flood Dashboard.
          </p>
        </div>
      </header>

      <section className="container feedback-body">
        <div className="feedback-form">
          <div className="feedback-frame">
            {!formLoaded && (
              <div className="feedback-loading" aria-hidden="true">
                <span className="feedback-spinner" />
                Loading the form…
              </div>
            )}
            <iframe
              src={EMBED_URL}
              title="Dashboard feedback form"
              loading="lazy"
              onLoad={() => setFormLoaded(true)}
            />
          </div>
          <p className="feedback-form-note">
            Form not showing?{" "}
            <a href={FORM_URL} target="_blank" rel="noopener noreferrer">
              Open it in a new tab ↗
            </a>
          </p>
        </div>

        <aside className="feedback-aside">
          <article className="card feedback-card feedback-card-warning" role="note">
            <span className="feedback-card-label">Not for emergencies</span>
            <p>
              This form isn’t monitored in real time. For current flood conditions, warnings and evacuation information,
              use the City and Borough of Juneau and the National Weather Service.
            </p>
            <div className="feedback-card-actions">
              <a
                className="btn btn-primary"
                href="https://juneau.org/emergency/emergency-flood-response"
                target="_blank"
                rel="noopener noreferrer"
              >
                CBJ flood information
              </a>
              <a
                className="btn btn-ghost"
                href="https://www.weather.gov/ajk/suicideBasin"
                target="_blank"
                rel="noopener noreferrer"
              >
                NWS Suicide Basin page
              </a>
            </div>
          </article>

          <article className="card feedback-card">
            <h2 className="feedback-card-title">What helps most</h2>
            <ul className="feedback-list">
              {HELPFUL.map(([title, detail]) => (
                <li key={title}>
                  <strong>{title}:</strong> {detail}
                </li>
              ))}
            </ul>
          </article>

          <article className="card feedback-card">
            <h2 className="feedback-card-title">Prefer email?</h2>
            <p>Questions, data requests or longer comments are welcome by email.</p>
            <a className="feedback-email" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </article>
        </aside>
      </section>
    </div>
  );
};

export default Feedback;
