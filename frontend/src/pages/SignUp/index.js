import { useRef } from 'react';
import { RESPONSE_STATUS, TEXT, USER_TYPE } from '../../lib/constants';
import { useAuth, useFetch } from '../../lib/hooks';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../index.module.css';
import { toast } from 'react-toastify';
import { getTwoHoursLater } from '../../lib/util';
import { useNavigate } from 'react-router-dom';
const cx = classNames.bind({ ...commonStyles, ...styles });

// the sign up page
export const SignUp = () => {
    const emailRef = useRef(null);
    const nameRef = useRef(null);
    const { post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const { setCookie } = useAuth({ checkCookie: false });
    const navigate = useNavigate();

    const onSignUp = () => {
        if(emailRef.current.value === '') toast(TEXT.NEED_EMAIL);
        else if(nameRef.current.value === '') toast(TEXT.NEED_NAME);
        else {
            post({ route: '/setNewUser', params: { email: emailRef.current.value, name: nameRef.current.value, type: USER_TYPE.PARTICIPANT } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) {
                        const { accessToken, refreshToken } = res;
                        setCookie([
                            { key: 'accessToken', value: accessToken, attributes: { expires: getTwoHoursLater() } },
                            { key: 'refreshToken', value: refreshToken, attributes: { expires: 3 } }
                        ]);
                        navigate('/sessions');
                    }
                    else toast('Error signing up.');
                })
                .catch(() => toast('Error signing up.'));
        }
    }

    return <div className={cx(styles.block, commonStyles.defaultFloatingDiv)} data-testid='signup-wrapper'>
        <input className={cx(styles.input)} placeholder={TEXT.YOUR_EMAIL} ref={emailRef}/>
        <input className={cx(styles.input)} placeholder={TEXT.YOUR_NAME} ref={nameRef}/>
        <div className={cx(commonStyles.defaultButton, styles.signUp)} onClick={onSignUp} data-testid='signup-button'>
            {TEXT.SIGN_UP}
        </div>
    </div>;
}