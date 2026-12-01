/* =========================================================
   AUTH CONTEXT — who is logged in
   Only the JWT is kept in the browser (localStorage "em_token").
   The profile (role, name, university, invId) comes from
   GET /api/auth/me when the app loads.

   const { user, loading, serverDown, login, logout } = useAuth();
========================================================= */

import { createContext, useContext, useEffect, useState } from "react";
import { api, getAuthToken, saveAuthToken, clearAuthToken } from "../api/client";

const AuthContext = createContext(null);

export function homeFor(user) {
  return user && user.role === "invigilator" ? "/invigilator" : "/admin";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAuthToken()));
  const [serverDown, setServerDown] = useState(false);

  // ask the server who this token belongs to (skip it if there's no token)
  useEffect(function () {
    if (!getAuthToken()) return;
    api("GET", "/auth/me")
      .then(function (profile) { setUser(profile); })
      .catch(function (err) {
        // 401: client.js has already cleared the token
        // anything else: keep the token, the server may be restarting
        if (err.status !== 401) { setServerDown(true); }
      })
      .finally(function () { setLoading(false); });
  }, []);

  // called by the Login page with the reply from POST /auth/login
  function login(token, profile) {
    saveAuthToken(token);
    setServerDown(false);
    setUser(profile);
  }

  function logout() {
    clearAuthToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, serverDown, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
