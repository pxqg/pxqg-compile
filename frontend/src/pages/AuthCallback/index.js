import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth, useFetch } from '../../lib/hooks';
import { toast } from "react-toastify";
import { RESPONSE_STATUS } from '../../lib/constants';
import { getTwoHoursLater } from "../../lib/util";

export const AuthCallback = () => {
  const { get } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
  const [cookiesSet, setCookiesSet] = useState(false);
  const { auth, setCookie } = useAuth({ checkCookie: cookiesSet, navigateIfNoCookie: false });
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const getUserTokens = async () => {
      const searchParams = new URLSearchParams(location.search);
      const email = searchParams.get('email');

      if (!email) {
        toast('Authentication failed. Please try again.');
        navigate('/');
        return;
      }

      try {
        const response = await get({ route: '/getUserTokens', params: { email } });
        if (response.status === RESPONSE_STATUS.SUCCESS) {
          const { accessToken, refreshToken } = response.res;
          setCookie([
            { key: 'accessToken', value: accessToken, attributes: { expires: getTwoHoursLater() } },
            { key: 'refreshToken', value: refreshToken, attributes: { expires: 3 } }
          ]);
          setCookiesSet(true); // Trigger useAuth to check cookies
        } else {
          toast('Authentication failed. Please try again.');
          navigate('/');
        }
      } catch (error) {
        toast('An error occurred. Please try again.');
        navigate('/');
      }
    };

    getUserTokens();
  }, [location]);

  useEffect(() => {
    if (cookiesSet && Object.keys(auth).length > 0) {
      if (auth.type === 'researcher') {
        navigate('/dashboard');
      } else {
        navigate('/sessions');
      }
    }
  }, [cookiesSet, auth]);

  return <div>Verifying your login...</div>;
};