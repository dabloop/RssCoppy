
import { Routes, Route } from 'react-router-dom';
import { useEffect, useState } from "react";

import axios from "axios";

import Feeds from './components/Pages/Feeds/Feeds';
import Login from './components/Pages/Auth/Login';
import Register from './components/Pages/Auth/Register';


import RequireAuth from './hooks/RequireAuth';
import PersistLogin from './hooks/PersistLogin';
import PublicOnly from './hooks/PublicOnly';
import useAuth from './hooks/useAuth';


export default function App() {

    const { auth, setAuth } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeApp = async () => {
            setLoading(true);

            await checkAuth();

            setLoading(false);
        };

        initializeApp();
    }, []);



    const checkAuth = async () => {
        try {
            // ${import.meta.env.VITE_APP_BACKEND_URL}
            const response = await axios.get(`http://localhost:3001/refresh`, { withCredentials: true });
            const newAuth = {
                accessToken: response.data.accessToken,
            };
            setAuth(newAuth);

        } catch (err) {
            
        }
    };

    return (
        <Routes>
            <Route element={<PublicOnly />}>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
            </Route>
            
            <Route element={<PersistLogin />}>
                <Route element={<RequireAuth />}>
                    <Route path="/" element={<Feeds />} />
                </Route>
            </Route>
        </Routes>
    );
}