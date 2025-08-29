import { useNavigate } from "react-router-dom";
import { useAuth, useFetch } from '../../lib/hooks';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../index.module.css';
import { TEXT, RESPONSE_STATUS, ENTER_EMAIL, ENTER } from '../../lib/constants';
import VandyIcon from '../../assets/icons/vandy.svg';
import { toast } from "react-toastify";
import { getTwoHoursLater } from "../../lib/util";
import { useRef } from "react";
const cx = classNames.bind({ ...styles, ...commonStyles })

export const Home = () => {
    const { get } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const { setCookie } = useAuth({ checkCookie: true });
    const emailRef = useRef(null);
    const navigate = useNavigate();

    // this function fires when the user clicks on the 'Enter' button
    const onEnter = () => {
        if(emailRef.current.value === '') toast('Please provide your email to enter.');
        else get({ route: '/getUserTokens', params: { email: emailRef.current.value } })
            .then(response => {
                const { status, res } = response;
                if(status === RESPONSE_STATUS.SUCCESS) {
                    const { accessToken, refreshToken } = res;
                    setCookie([
                        { key: 'accessToken', value: accessToken, attributes: { expires: getTwoHoursLater() } },
                        { key: 'refreshToken', value: refreshToken, attributes: { expires: 3 } }
                    ]);
                }
                else if(status === RESPONSE_STATUS.NO_USER_EMAIL) {
                    navigate('/signup');
                }
                else toast('Error entering');
            })
            .catch(() => toast('Error entering'));
    }

    return <div className={cx(styles.block, commonStyles.defaultFloatingDiv)} data-testid='home-wrapper'>
        <div className={cx(styles.caption)} data-testid='home-title'>{TEXT.APP_TITLE}</div>
        <img src={VandyIcon} className={cx(styles.vandyIcon, commonStyles.defaultIcon)} data-testid='home-img'/>
        <div className={cx(styles.info)}>
            <input className={cx(styles.input)} placeholder={ENTER_EMAIL} ref={emailRef}/>
        </div>
        <div className={cx(styles.info)}>
            <div className={cx(commonStyles.defaultButton, styles.enter)} onClick={onEnter}>{ENTER}</div>
        </div>
    </div>
}