import { createContext, useState } from "react";

export const AuthenticationContext = createContext(null);
// A context provider for authentication process
export const AuthenticationProvider = ({ children }) => {
    const [auth, setAuth] = useState({});
    return <AuthenticationContext.Provider value={{ auth, setAuth }}>
        {children}
    </AuthenticationContext.Provider>
}