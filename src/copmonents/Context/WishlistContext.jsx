import axios from 'axios';
import { createContext, useContext, useState } from 'react';
import { UserContext } from './UserContext';

export const WishlistContext = createContext(null);
const url = 'https://ecommerce.routemisr.com/api/v1/wishlist';

export default function WishlistContextProvider({ children }) {
  const { userLogin } = useContext(UserContext);
  const [wish, setwish] = useState(null);

  async function request(method, path = '', data) {
    try {
      return await axios({ method, url: url + path, data, headers: { token: userLogin }, timeout: 12000 });
    } catch (error) {
      return error;
    }
  }

  return (
    <WishlistContext.Provider value={{
      getWishlist: () => request('get'),
      removeWishlist: (id) => request('delete', '/' + id),
      addwishlistProduct: (productId) => request('post', '', { productId }),
      wish, setwish,
    }}>
      {children}
    </WishlistContext.Provider>
  );
}
