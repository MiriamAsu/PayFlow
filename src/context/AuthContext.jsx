import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext =
  createContext(null);

export function AuthProvider({
  children,
}) {
  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    const token =
      localStorage.getItem("token");

    const savedUser =
      localStorage.getItem(
        "payflow_user"
      );

    if (!token) {
      setLoading(false);
      return;
    }

    if (savedUser) {
      try {
        setUser(
          JSON.parse(savedUser)
        );
      } catch {
        localStorage.removeItem(
          "payflow_user"
        );
      }
    }

    // Confirm the token with backend
    api.get("/auth/me")
      .then((response) => {
        const serverUser =
          response.data.user;

        setUser(serverUser);

        localStorage.setItem(
          "payflow_user",
          JSON.stringify(
            serverUser
          )
        );
      })
  .catch((error) => {
  const status = error.response?.status;

  if (status === 401 || status === 403 || status === 404) {
    localStorage.removeItem("token");
    localStorage.removeItem("payflow_user");
    setUser(null);
  } else {
    console.error(
      "Unable to verify authentication:",
      error.message
    );
  }
})
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // =========================
  // LOGIN
  // =========================

  const login = async (
    email,
    password
  ) => {
    const response =
      await api.post(
        "/auth/login",
        {
          email,
          password,
        }
      );

    const {
      token,
      user,
    } = response.data;

    localStorage.setItem(
      "token",
      token
    );

    localStorage.setItem(
      "payflow_user",
      JSON.stringify(user)
    );

    setUser(user);

    return user;
  };

  // =========================
  // REGISTER
  // =========================

  const register = async (formData) => {
  const response = await api.post(
    "/auth/register",
    formData
  );

  return response.data;
};

  // =========================
  // LOGOUT
  // =========================

  const logout = () => {
    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "payflow_user"
    );

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated:
          Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}