import React, { createContext, useContext, useState } from 'react';

const BusinessAuthContext = createContext();

export const BusinessAuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('businessToken') || null);
  const [business, setBusiness] = useState(
    JSON.parse(localStorage.getItem('businessUser')) || null
  );

  const loginBusiness = (token, user) => {
    localStorage.setItem('businessToken', token);
    localStorage.setItem('businessUser', JSON.stringify(user));
    setToken(token);
    setBusiness(user);
  };

  const logoutBusiness = () => {
    localStorage.removeItem('businessToken');
    localStorage.removeItem('businessUser');
    setToken(null);
    setBusiness(null);
  };

  return (
    <BusinessAuthContext.Provider value={{ token, business, loginBusiness, logoutBusiness }}>
      {children}
    </BusinessAuthContext.Provider>
  );
};

export const useBusinessAuth = () => useContext(BusinessAuthContext);
