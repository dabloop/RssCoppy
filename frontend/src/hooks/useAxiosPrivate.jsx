import axios from "axios";
import { axiosPrivate, BASE_URL } from "../api/axios";
import { useEffect } from "react";
import useAuth from "./useAuth";

let refreshPromise = null;
const refreshTokenOnce = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .get(`${BASE_URL}/refresh`, { withCredentials: true })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const useAxiosPrivate = () => {
  const { auth, setAuth } = useAuth();

  useEffect(() => {
    const reqId = axiosPrivate.interceptors.request.use(
      (config) => {
        if (!config.headers["Authorization"] && auth?.accessToken) {
          config.headers["Authorization"] = `Bearer ${auth.accessToken}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const resId = axiosPrivate.interceptors.response.use(
      (res) => res,
      async (error) => {
        const prevRequest = error?.config;
        const status = error?.response?.status;

        if (!prevRequest || prevRequest._retry) return Promise.reject(error);
        if (status !== 401 && status !== 403) return Promise.reject(error);

        prevRequest._retry = true;

        try {
          const res = await refreshTokenOnce();
          const newAccess = res?.data?.accessToken;
          if (!newAccess) throw new Error("No access token in refresh response");

          setAuth((prev) => {
            const next = { ...(prev || {}), accessToken: newAccess };
            try {
              localStorage.setItem("auth", JSON.stringify(next));
            } catch {}
            return next;
          });

          prevRequest.headers["Authorization"] = `Bearer ${newAccess}`;
          return axiosPrivate(prevRequest);
        } catch (e) {
          setAuth({});
          try { localStorage.removeItem("auth"); } catch {}
          return Promise.reject(error);
        }
      }
    );

    return () => {
      axiosPrivate.interceptors.request.eject(reqId);
      axiosPrivate.interceptors.response.eject(resId);
    };
  }, [auth?.accessToken, setAuth]);

  return axiosPrivate;
};

export default useAxiosPrivate;
