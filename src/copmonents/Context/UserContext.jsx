import { createContext, useState } from 'react';

export const UserContext = createContext(null);

export default function UserContextProvider({ children }) {
  const [userLogin, setuserLogin] = useState(() => {
    const token = localStorage.getItem('userToken');
    if (token === 'undefined' || token === 'null') {
      localStorage.removeItem('userToken');
      return null;
    }
    return token;
  });

  return <UserContext.Provider value={{ userLogin, setuserLogin }}>{children}</UserContext.Provider>;
}
