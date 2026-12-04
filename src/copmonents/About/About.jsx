import { Link } from 'react-router-dom';

export default function About() {
  return (
    <section className="fc-info">
      <span className="fc-eyebrow">About FreshCart</span>
      <h1>Everyday essentials, all in one place.</h1>
      <p>Browse fashion, tech, beauty and home essentials. Sign in to save your favourites, manage your cart and review your orders.</p>
      <Link className="fc-button" to="/producte">Explore the shop</Link>
    </section>
  );
}
