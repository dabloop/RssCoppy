import { useEffect, useState, useRef } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import useAuth from "./useAuth";

const PersistLogin = () => {
    const { auth, setAuth } = useAuth();
    const [isLoading, setIsLoading] = useState(true);
    const ran = useRef(false);

    useEffect(() => {
        const verifyRefreshToken = async () => {
            try {
                const response = await axios.get('http://localhost:3001/refresh', {
                    withCredentials: true
                });
                setAuth({ accessToken: response.data.accessToken });
            } catch (err) {
                // not logged in
            } finally {
                setIsLoading(false);
            }
        };

        if (!auth?.accessToken && !ran.current) {
            ran.current = true;
            verifyRefreshToken();
        } else {
            setIsLoading(false);
        }
    }, []);

    return isLoading ? null : <Outlet />;
};

export default PersistLogin;