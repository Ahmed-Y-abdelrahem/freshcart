import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="fc-footer">
      <div className="fc-footer-content">
        <div><Link className="fc-brand" to="/">FreshCart</Link><p>Fashion, tech and everyday essentials.</p></div>
        <nav aria-label="Footer navigation">
          <Link to="/producte">Shop</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/about">About</Link>
        </nav>
        <small>© {new Date().getFullYear()} FreshCart</small>
      </div>
    </footer>
  );
}
