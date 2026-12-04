import axios from 'axios';
import { createContext, useContext, useEffect, useState } from 'react';
import { UserContext } from './UserContext';

export const CartContext = createContext(null);
const api = 'https://ecommerce.routemisr.com/api/v1';

export default function CartContextProvider({ children }) {
  const { userLogin } = useContext(UserContext);
  const [cart, setcart] = useState(null);
  const [cartId, setcartId] = useState(null);

  async function request(method, path, data, params, signal) {
    try {
      return await axios({ method, url: api + path, data, params, signal, headers: { token: userLogin }, timeout: 12000 });
    } catch (error) {
      return error;
    }
  }

  useEffect(() => {
    setcart(null);
    setcartId(null);
    if (!userLogin) return;
    const controller = new AbortController();
    axios.get(api + '/cart', { headers: { token: userLogin }, signal: controller.signal, timeout: 12000 })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setcart(data);
          setcartId(data.data?._id || null);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [userLogin]);

  return (
    <CartContext.Provider value={{
      getLoggedCart: () => request('get', '/cart'),
      addProduct: (productId) => request('post', '/cart', { productId }),
      updateProduct: (id, count) => request('put', '/cart/' + id, { count }),
      removeProduct: (id) => request('delete', '/cart/' + id),
      deleteAllProduct: () => request('delete', '/cart'),
      checkoutCart: (id, url, shippingAddress) => request('post', '/orders/checkout-session/' + id, { shippingAddress }, { url }),
      cart, setcart, cartId: cart?.data?._id || cartId, setcartId,
    }}>
      {children}
    </CartContext.Provider>
  );
}
