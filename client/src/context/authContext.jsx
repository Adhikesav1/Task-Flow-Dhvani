import { createContext, useContext, useState, useEffect } from 'react';
import api, { setAccessToken } from '../api/axios';


// entire file is the funnctionality of the authservice from angular.

// creates an new context that any component can see or use
const AuthContext = createContext(null);

// anything that is inside authprovide tag in app.jsx is the children here
export const AuthProvider = ({ children }) => {

  // same initiate value value with usestate
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  //use effect is always lifecyclehooks
  useEffect(() => {
    //restore login when user hits reload button in browser
    const restoreSession = async () => {
      try {
        //gets the new tokens and sets them 
        const { data } = await api.post('/auth/refresh');
        setAccessToken(data.accessToken);
        setUser(data.user);
      } catch {
        //if there are errors sets token to null
        setAccessToken(null);
        setUser(null);
      } finally {
        //setting loading to false
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Called after verifyLogin success
  const setAuthData = (token, userData) => {
    setAccessToken(token);
    setUser(userData);
  };

  // logout api called 
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
        // ignore errors
    } finally {
      //null the tokens
      setAccessToken(null);
      setUser(null);
    }
  };

  return (
    //values to be return each time the use auth is called.
    <AuthContext.Provider value={{ user, loading, setAuthData, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  //this grabs the value that is value={{ user, loading, setAuthData, logout )}
  ///returns the context value given by the nearest authprovider
  const ctx = useContext(AuthContext);
  // if we call use auth in a component whihc is not inside an auth provider in app.jsx then throw error
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};