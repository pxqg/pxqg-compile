import {
    BrowserRouter,
    Routes,
    Route,
} from "react-router-dom";
import './index.module.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthenticationProvider } from "./lib/contexts";
import { DashBoard } from "./pages/DashBoard";
import { EditSession } from "./pages/EditSession";
import { Home } from "./pages/Home";
import { Layout } from "./pages/Layout";
import { LiveSession } from "./pages/LiveSession/index.js";
import { Sessions } from "./pages/Sessions";
import { SignUp } from "./pages/SignUp";
import { AuthCallback } from "./pages/AuthCallback";

export const App = () => {
    return <AuthenticationProvider>
        <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true}/>
        <BrowserRouter>
            <Routes>
                <Route path='/' element={<Layout />}>
                    <Route index element={<Home />}/>
                    <Route path='signup' element={<SignUp />} />
                    <Route path='dashboard' element={<DashBoard />} />
                    <Route path='sessions' element={<Sessions />} />
                    <Route path='editSession/:sessionId' element={<EditSession />} />
                    <Route path='liveSession/:sessionId' element={<LiveSession />} />
                    {<Route path='*' element={<Home />}/>}
                    <Route path = "authcallback" element = {< AuthCallback/>} />
                </Route>
            </Routes>
        </BrowserRouter>
    </AuthenticationProvider>
}