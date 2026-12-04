import { useState } from 'react';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';

export default function Categories({ brands = false }) {
  const [search, setSearch] = useState('');
  const directory = brands ? 'brands' : 'categories';
  const { data = [], isPending, isError, refetch } = useQuery({
    queryKey: [directory],
    queryFn: async () => (await axios.get('https://ecommerce.routemisr.com/api/v1/' + directory, { timeout: 12000, params: { limit: 50 } })).data.data,
    retry: false,
  });
  const entries = data.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <section className="fc-section fc-products">
      <div className="fc-section-head"><h1>{brands ? 'Shop by brand' : 'Shop by category'}</h1></div>
      <label className="fc-search">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <span className="sr-only">Search {directory}</span>
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={'Search ' + directory} />
      </label>
      {isPending && <p className="fc-status" role="status">Loading {directory}…</p>}
      {isError && <div className="fc-status"><p>We couldn’t load {directory}.</p><button type="button" className="fc-button" onClick={() => refetch()}>Try again</button></div>}
      {!isPending && !isError && !entries.length && <p className="fc-status" role="status">No results found.</p>}
      <div className="fc-category-list">
        {entries.map(({ _id, name, image }) => (
          <Link key={_id} to={'/producte?' + (brands ? 'brand=' : 'category=') + encodeURIComponent(name)}>
            <img src={image} alt="" loading="lazy" style={brands ? { objectFit: 'contain' } : undefined} />
            <span>{name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
