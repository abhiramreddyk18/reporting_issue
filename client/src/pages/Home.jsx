import { Link } from "react-router-dom";

import Button from "../components/common/Button.jsx";
import Footer from "../components/layout/Footer.jsx";
import Navbar from "../components/layout/Navbar.jsx";

const Home = () => (
  <div className="app-shell">
    <Navbar />
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Community-first reporting</p>
            <h1>Spot a local issue. Report it fast. Track what happens next.</h1>
            <p className="hero-copy">
              CivicTrack helps residents report potholes, garbage, water problems, streetlight outages, and more in one shared queue.
            </p>
            <div className="hero-actions">
              <Link to="/issues/new">
                <Button>Create an issue</Button>
              </Link>
              <Link to="/issues" className="text-link">
                Browse open issues
              </Link>
            </div>
          </div>
          <div className="hero-panel card">
            <h3>How it works</h3>
            <ul className="simple-list">
              <li>Residents submit an issue with location and details.</li>
              <li>Nearby duplicate issues are grouped to keep the queue clean.</li>
              <li>Reports and upvotes raise the priority for admins.</li>
              <li>Admins update status as work moves forward.</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
    <Footer />
  </div>
);

export default Home;
