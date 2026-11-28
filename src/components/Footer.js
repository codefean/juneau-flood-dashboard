import React from "react";
import "./Footer.css";

// Files in /public, wherever the site is hosted (e.g. a GitHub Pages sub-path)
const PUBLIC = process.env.PUBLIC_URL || "";

const PARTNERS = [
  { href: "https://akcasc.org/", src: `${PUBLIC}/logos/akcasc.png`, alt: "Alaska Climate Adaptation Science Center", h: 48 },
  { href: "https://www.iarc.uaf.edu/", src: `${PUBLIC}/logos/IARC.png`, alt: "International Arctic Research Center", h: 42 },
  { href: "https://www.uaa.alaska.edu/", src: `${PUBLIC}/logos/UAA.png`, alt: "University of Alaska Anchorage", h: 40 },
  { href: "https://www.uaf.edu/", src: `${PUBLIC}/logos/UAF.png`, alt: "University of Alaska Fairbanks", h: 60 },
  { href: "https://uas.alaska.edu/", src: `${PUBLIC}/logos/UAS.png`, alt: "University of Alaska Southeast", h: 60 },
  { href: "https://www.usgs.gov/", src: `${PUBLIC}/logos/USGS.png`, alt: "U.S. Geological Survey", h: 40 },
  { href: "https://www.weather.gov/juneau/", src: `${PUBLIC}/logos/NWS.png`, alt: "National Weather Service", h: 60 },
  { href: "https://www.juneau.org/", src: `${PUBLIC}/logos/juneau.png`, alt: "City and Borough of Juneau", h: 60 },
  { href: "https://www.nsf.gov/", src: `${PUBLIC}/logos/NSF.png`, alt: "National Science Foundation", h: 60 },
];

const Footer = () => (
  <footer className="site-footer">
    <div className="container footer-inner">
      <h2 className="footer-heading">Supported by</h2>

      <ul className="footer-logos">
        {PARTNERS.map((p) => (
          <li key={p.href}>
            <a href={p.href} target="_blank" rel="noopener noreferrer" className="footer-logo-tile">
              <img src={p.src} alt={p.alt} style={{ maxHeight: p.h }} />
            </a>
          </li>
        ))}
      </ul>

      <div className="footer-meta">
        <p>
          Questions or comments? Email <a href="mailto:UAS-GLOF-info@alaska.edu">UAS-GLOF-info@alaska.edu</a>
        </p>
        <p>
          AK CASC is a partnership between the University of Alaska and the USGS, and is hosted at the UAF
          International Arctic Research Center.
        </p>
        <p>
          The{" "}
          <a href="https://www.alaska.edu/alaska" target="_blank" rel="noopener noreferrer">
            University of Alaska
          </a>{" "}
          is an Equal Opportunity/Equal Access Employer and Educational Institution. The University is committed to a{" "}
          <a href="https://www.alaska.edu/nondiscrimination" target="_blank" rel="noopener noreferrer">
            policy of nondiscrimination
          </a>{" "}
          against individuals on the basis of any legally protected status.
        </p>
        <p>
          UA is committed to providing accessible websites.{" "}
          <a href="https://www.alaska.edu/webaccessibility" target="_blank" rel="noopener noreferrer">
            Learn more about UA’s notice of web accessibility.
          </a>
        </p>
        <p>
          © {new Date().getFullYear()} Alaska Climate Adaptation Science Center.{" "}
          <a href="mailto:info@akcasc.org">Contact AK CASC</a>
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
