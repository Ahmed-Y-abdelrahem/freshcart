import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

export default function CategoriesSlider() {
  const { data = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await axios.get('https://ecommerce.routemisr.com/api/v1/categories', { timeout: 12000 })).data.data,
    retry: false,
  });

  return (
    <section className="fc-section fc-categories" aria-labelledby="category-title">
      <div className="fc-section-head">
        <h2 id="category-title">Shop by category</h2>
        <Link to="/categories">View all <span aria-hidden="true">↗</span></Link>
      </div>
      {data.length > 0 && <div className="fc-category-list">
        {data.slice(0, 6).map(({ _id, name, image }) => (
          <Link key={_id} to={'/producte?category=' + encodeURIComponent(name)}>
            <img src={image} alt="" loading="lazy" />
            <span>{name}</span>
          </Link>
        ))}
      </div>}
    </section>
  );
}
