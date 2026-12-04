import { useContext, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';
import { CartContext } from '../Context/CartContext';

export default function Navbar() {
  const { cart, setcart } = useContext(CartContext);
  const { userLogin, setuserLogin } = useContext(UserContext);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  function logout() {
    localStorage.removeItem('userToken');
    setuserLogin(null);
    setcart(null);
    queryClient.removeQueries({ queryKey: ['wishlist'] });
    close();
    navigate('/');
  }

  return (
    <header className="fc-header">
      <nav className="fc-nav" aria-label="Main navigation">
        <Link className="fc-brand" to="/" onClick={close}>
          <span><i className="fa-solid fa-basket-shopping" aria-hidden="true" /></span> FreshCart
        </Link>
        <button className="fc-menu" type="button" aria-controls="fc-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          <i className={'fa-solid ' + (open ? 'fa-xmark' : 'fa-bars')} aria-hidden="true" />
          <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        </button>
        <div id="fc-navigation" className={'fc-navigation' + (open ? ' is-open' : '')}>
          <div className="fc-nav-links">
            <NavLink to="/" end onClick={close}>Home</NavLink>
            <NavLink to="/producte" onClick={close}>Shop</NavLink>
            <NavLink to="/categories" onClick={close}>Categories</NavLink>
            <NavLink to="/brand" onClick={close}>Brands</NavLink>
          </div>
          <div className="fc-nav-actions">
            {userLogin ? <>
              <NavLink to="/wishlist" onClick={close} aria-label="Wishlist"><i className="fa-regular fa-heart" aria-hidden="true" /></NavLink>
              <NavLink to="/cart" onClick={close} aria-label={'Cart, ' + (cart?.numOfCartItems || 0) + ' items'}><i className="fa-solid fa-bag-shopping" aria-hidden="true" /> {cart?.numOfCartItems || 0}</NavLink>
              <NavLink to="/allorders" onClick={close}>Orders</NavLink>
              <button type="button" onClick={logout}>Sign out</button>
            </> : <>
              <NavLink to="/login" onClick={close}>Sign in</NavLink>
              <Link className="fc-button" to="/contact" onClick={close}>Create account</Link>
            </>}
          </div>
        </div>
      </nav>
    </header>
  );
}
