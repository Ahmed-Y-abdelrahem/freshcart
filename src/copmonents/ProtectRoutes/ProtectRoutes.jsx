import { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { UserContext } from '../Context/UserContext';

export default function ProtectRoutes({ children }) {
  const { userLogin } = useContext(UserContext);
  const { pathname, search, hash } = useLocation();
  return userLogin ? children : <Navigate to="/login" replace state={{ from: pathname + search + hash }} />;
}
