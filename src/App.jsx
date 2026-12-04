import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import './App.css';
import './storefront.css';
import Home from './copmonents/Home/Home';
import About from './copmonents/About/About';
import Contact from './copmonents/Contact/Contact';
import Layout from './copmonents/Layout/Layout';
import Login from './copmonents/Login/Login';
import UserContextProvider from './copmonents/Context/UserContext';
import Producte from './copmonents/Product/Producte';
import ProtectRoutes from './copmonents/ProtectRoutes/ProtectRoutes';
import ProductDetails from './copmonents/ProductDetails/ProductDetails';
import Cart from './copmonents/Cart/Cart';
import CartContextProvider from './copmonents/Context/CartContext';
import Checkout from './copmonents/Checkout/Checkout';
import Allorders from './copmonents/Allorders/Allorders';
import Categories from './copmonents/Categories/Categories';
import Brand from './copmonents/Brand/Brand';
import WishlistContextProvider from './copmonents/Context/WishlistContext';
import Wishlist from './copmonents/Wishlist/Wishlist';
import Forgetpass from './copmonents/Forgetpass/Forgetpass';
import Verify from './copmonents/Verfiy/Verfiy';
import ResetPassword from './copmonents/Resetpassword/Resetpassword';

const query = new QueryClient();
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
      { path: 'cart', element: <ProtectRoutes><Cart /></ProtectRoutes> },
      { path: 'categories', element: <Categories /> },
      { path: 'brand', element: <Brand /> },
      { path: 'wishlist', element: <ProtectRoutes><Wishlist /></ProtectRoutes> },
      { path: 'checkout', element: <ProtectRoutes><Checkout /></ProtectRoutes> },
      { path: 'allorders', element: <ProtectRoutes><Allorders /></ProtectRoutes> },
      { path: 'productDetails/:id/:category', element: <ProductDetails /> },
      { path: 'producte', element: <Producte /> },
      { path: 'contact', element: <Contact /> },
      { path: 'login', element: <Login /> },
      { path: 'forgetpass', element: <Forgetpass /> },
      { path: 'resetpassword', element: <ResetPassword /> },
      { path: 'verfiy', element: <Verify /> },
    ],
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={query}>
      <UserContextProvider>
        <WishlistContextProvider>
          <CartContextProvider>
            <RouterProvider router={router} />
            <Toaster />
          </CartContextProvider>
        </WishlistContextProvider>
      </UserContextProvider>
    </QueryClientProvider>
  );
}
