import { Link } from 'react-router-dom';
import Producte from '../Product/Producte';
import CategoriesSlider from '../CategoriesSlider/CategoriesSlider';

export default function Home() {
  return (
    <>
      <section className="fc-hero" aria-labelledby="home-title">
        <div className="fc-hero-copy">
          <span className="fc-eyebrow">Style · Tech · Daily essentials</span>
          <h1 id="home-title">Good finds.<br />Every day.</h1>
          <p>From your next favourite outfit to the tech and essentials you reach for every day.</p>
          <Link className="fc-button" to="/producte">Explore the shop <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <CategoriesSlider />
      <Producte featured />
    </>
  );
}
