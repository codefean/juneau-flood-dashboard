import "./SuicideBasin.css";

const STORY_MAP_URL = "https://storymaps.arcgis.com/stories/72cef125bbfa4f989356bf9350cd5d63";

const SuicideBasin = () => (
  <div className="sb-page">
    <header className="page-hero">
      <div className="container">
        <span className="eyebrow">Suicide Basin</span>
        <h1>How Suicide Basin works</h1>
        <p>
          Suicide Basin is an over-deepened bedrock basin about 3 km up the Mendenhall Glacier in Juneau, Alaska. It
          was formed by the retreat of the Suicide Glacier, which left an open space alongside the Mendenhall Glacier.
          Because Mendenhall Glacier dams the basin, meltwater collects there; when it escapes beneath the ice dam,
          billions of gallons can be released into Mendenhall Lake, causing the annual outburst floods downstream.
        </p>
      </div>
    </header>

    <section className="container sb-story">
      <div className="story-map-frame">
        <iframe src={STORY_MAP_URL} title="Understand the Mendenhall glacial outburst flood (story map)" allowFullScreen allow="geolocation" loading="lazy" />
      </div>
      <a className="btn btn-outline story-map-open" href={STORY_MAP_URL} target="_blank" rel="noopener noreferrer">
        Open the story map in a new tab
      </a>
    </section>
  </div>
);

export default SuicideBasin;
