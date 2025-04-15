"use client";
import { createContext, useReducer, useEffect} from "react";
import { useState } from "react";

export const AuthContext = createContext();

// Auth reducer to manage user state
export const authReducer = (state, action) => {
    switch (action.type) {
        case "LOGIN":
            return {
                user: action.payload,
            };
        case "LOGOUT":
            return {
                user: null,
            };
        default:
            return state;
    }
};

// AuthContextProvider component to provide auth state and dispatch function
export const AuthContextProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, {
        user: null,
    })
    const [loading, setLoading] = useState(true); // NEW

    // Check for user in local storage, if yes, dispatch login action
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("user"));
        if (user) {
            dispatch({ type: "LOGIN", payload: user });
        }
        setLoading(false); // Set loading to false after checking local storage
    }, []);

    console.log("AuthContext state", state);
    return (
        <AuthContext.Provider value={{ ...state, dispatch, loading }}>
            {children}
        </AuthContext.Provider>
    )
} 
 