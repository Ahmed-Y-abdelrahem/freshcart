import axios from 'axios';
import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { CartContext } from '../Context/CartContext';
import { WishlistContext } from '../Context/WishlistContext';
import { UserContext } from '../Context/UserContext';

const price = new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP', maximumFractionDigits: 2 });

function ProductCardImage({ src }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="fc-card-image">
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <span className="fc-card-image-placeholder">
          <i className="fa-regular fa-image" aria-hidden="true" />
          Image unavailable
        </span>
      )}
    </div>
  );
}

export default function Producte({ featured = false, relatedTo }) {
  const { addProduct, setcart } = useContext(CartContext);
  const { getWishlist, addwishlistProduct, removeWishlist } = useContext(WishlistContext);
  const { userLogin } = useContext(UserContext);
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const category = relatedTo?.category.name ?? params.get('category');
  const isPreview = featured || Boolean(relatedTo);
  const brand = params.get('brand');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(12);
  const [pending, setPending] = useState('');
  const { data: catalog = [], isPending, isError, refetch } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const fetchPage = async (page) => (await axios.get('https://ecommerce.routemisr.com/api/v1/products', {
        params: { limit: 50, page }, timeout: 12000,
      })).data;
      const first = await fetchPage(1);
      const remaining = await Promise.all(Array.from({ length: first.metadata.numberOfPages - 1 }, (_, index) => fetchPage(index + 2)));
      return [...first.data, ...remaining.flatMap((page) => page.data)];
    },
    staleTime: 60000,
    retry: false,
  });
  const wishlist = useQuery({
    queryKey: ['wishlist', Boolean(userLogin)],
    enabled: Boolean(userLogin),
    queryFn: async () => (await getWishlist()).data?.data || [],
    staleTime: 0,
    retry: false,
  });
  const products = catalog.filter((product) =>
    (!category || featured || product.category.name === category) &&
    (!relatedTo || product.id !== relatedTo.id) &&
    (!brand || isPreview || product.brand?.name === brand) &&
    product.title.toLowerCase().includes(query.trim().toLowerCase()));
  const visible = products.slice(0, isPreview ? 4 : limit);

  async function handleAction(product, action, saved) {
    if (!userLogin) {
      navigate('/login', { state: { from: pathname + search } });
      return;
    }
    setPending(action + product.id);
    try {
      const request = action === 'cart' ? addProduct : saved ? removeWishlist : addwishlistProduct;
      const response = await request(product.id);
      if (response.data?.status !== 'success') {
        toast.error(response.response?.data?.message || 'Something went wrong. Please try again.');
        return;
      }
      if (action === 'cart') {
        setcart(response.data);
      } else {
        await wishlist.refetch();
      }
      toast.success(action === 'cart' ? 'Added to cart' : saved ? 'Removed from wishlist' : 'Saved to wishlist');
    } finally {
      setPending('');
    }
  }

  if (relatedTo && !isPending && !isError && products.length === 0) return null;

  const Title = isPreview ? 'h2' : 'h1';
  return (
    <section className="fc-section fc-products" aria-labelledby="catalog-title">
      <div className="fc-section-head">
        <Title id="catalog-title">{relatedTo ? 'Related products' : featured ? 'Featured finds' : category || brand || 'Shop all products'}</Title>
        {featured && <Link to="/producte">View all products ↗</Link>}
        {relatedTo && <Link to={'/producte?category=' + encodeURIComponent(category)}>View category ↗</Link>}
        {!isPreview && (category || brand) && <button onClick={() => setParams({})} type="button">Clear filter</button>}
      </div>
      {!isPreview && <label className="fc-search">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <span className="sr-only">Search products</span>
        <input type="search" value={query} placeholder="Search products" onChange={(event) => { setQuery(event.target.value); setLimit(12); }} />
      </label>}
      {isPending && <p className="fc-status" role="status">Loading products…</p>}
      {isError && <div className="fc-status" role="status"><p>We couldn’t load products. Please try again.</p><button className="fc-button" type="button" onClick={() => refetch()}>Try again</button></div>}
      {!isPending && !isError && products.length === 0 && <p className="fc-status" role="status">No products found.</p>}
      <div className="fc-product-grid">
        {visible.map((product) => {
          const saved = wishlist.data?.some((item) => (item.id || item._id) === product.id);
          return (
            <article key={product.id} className="fc-card">
              <Link to={'/productDetails/' + product.id + '/' + encodeURIComponent(product.category.name)}>
                <ProductCardImage key={product.imageCover} src={product.imageCover} />
                <p className="fc-card-category">{product.category.name}</p>
                <h3>{product.title}</h3>
              </Link>
              <button className="fc-save" type="button" aria-pressed={Boolean(saved)} aria-label={(saved ? 'Remove from wishlist: ' : 'Save to wishlist: ') + product.title}
                disabled={Boolean(pending)} onClick={() => handleAction(product, 'wishlist', saved)}>
                <i className={saved ? 'fa-solid fa-heart' : 'fa-regular fa-heart'} aria-hidden="true" />
              </button>
              <div className="fc-card-meta">
                <strong>{price.format(product.price)}</strong>
                <span><i className="fa-solid fa-star" aria-hidden="true" /> {product.ratingsAverage}</span>
              </div>
              <button className="fc-card-add" type="button" disabled={Boolean(pending)} onClick={() => handleAction(product, 'cart', saved)}>
                {pending === 'cart' + product.id ? 'Adding…' : 'Add to cart'}
              </button>
            </article>
          );
        })}
      </div>
      {!isPreview && products.length > limit && <button className="fc-button fc-more" type="button" onClick={() => setLimit(limit + 12)}>Show more products</button>}
    </section>
  );
}
