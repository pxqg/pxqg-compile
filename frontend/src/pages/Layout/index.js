import { Outlet } from "react-router-dom";
import { useEffect } from 'react';

export const Layout = () => {
    useEffect(() => {
        document.body.style.backgroundColor = '#F0F2F5';
    }, []);
    return <>
        <Outlet />
    </>;
}