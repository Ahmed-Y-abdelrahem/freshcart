import { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Producte from '../Product/Producte';
import { CartContext } from '../Context/CartContext';
import { WishlistContext } from '../Context/WishlistContext';
import { UserContext } from '../Context/UserContext';

export default function ProductDetails() {
  const { id } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { userLogin } = useContext(UserContext);
  const { addProduct, setcart } = useContext(CartContext);
  const { getWishlist, addwishlistProduct, removeWishlist } = useContext(WishlistContext);
  const [image, setImage] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  const { data: product, isPending, isError, refetch } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await axios.get('https://ecommerce.routemisr.com/api/v1/products/' + encodeURIComponent(id), { timeout: 12000 })).data.data,
    retry: false,
  });
  const wishlist = useQuery({
    queryKey: ['wishlist', Boolean(userLogin)],
    enabled: Boolean(userLogin),
    queryFn: async () => (await getWishlist()).data?.data || [],
    retry: false,
  });
  const saved = wishlist.data?.some((item) => (item.id || item._id) === id);

  async function update(action) {
    if (!userLogin) {
      navigate('/login', { state: { from: pathname } });
      return;
    }
    setPending(true);
    try {
      const request = action === 'cart' ? addProduct : saved ? removeWishlist : addwishlistProduct;
      const response = await request(id);
      if (response.data?.status !== 'success') {
        toast.error(response.response?.data?.message || 'Please try again.');
        return;
      }
      if (action === 'cart') {
        setcart(response.data);
        toast.success('Added to cart');
      } else {
        await wishlist.refetch();
        toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
      }
    } finally {
      setPending(false);
    }
  }

  if (isPending) return <p className="fc-status" role="status">Loading product…</p>;
  if (isError || !product) return <div className="fc-status"><p>We couldn’t load this product.</p><button type="button" className="fc-button" onClick={() => refetch()}>Try again</button></div>;
  const images = [...new Set([product.imageCover, ...(product.images || [])])].filter(Boolean);

  return (
    <section className="fc-detail">
      <Link className="fc-back" to="/producte">← Back to shop</Link>
      <div className="fc-detail-grid">
        <div>
          <img className="fc-detail-image" src={images.includes(image) ? image : images[0]} alt={product.title} />
          {images.length > 1 && <div className="fc-thumbnails">
            {images.map((src, index) => <button type="button" key={src} onClick={() => setImage(src)} aria-label={'Show product photo ' + (index + 1)}>
              <img src={src} alt="" loading="lazy" />
            </button>)}
          </div>}
        </div>
        <div>
          <Link className="fc-eyebrow" to={'/producte?category=' + encodeURIComponent(product.category.name)}>{product.category.name}</Link>
          <h1>{product.title}</h1>
          <p className="fc-detail-price">{new Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' }).format(product.price)}</p>
          <p><i className="fa-solid fa-star" aria-hidden="true" /> {product.ratingsAverage} / 5</p>
          <p className="fc-detail-description">{product.description}</p>
          <div className="fc-detail-actions">
            <button type="button" className="fc-button" onClick={() => update('cart')} disabled={pending}>Add to cart</button>
            <button type="button" className="fc-button" onClick={() => update('wishlist')} disabled={pending} aria-pressed={Boolean(saved)}>
              {saved ? 'Remove from wishlist' : 'Save to wishlist'}
            </button>
          </div>
        </div>
      </div>
      <Producte relatedTo={{ id, category: product.category }} />
    </section>
  );
}
