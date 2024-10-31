import { useFetch } from '../../lib/hooks';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../index.module.css';
import { TEXT, ENTER_EMAIL, ENTER } from '../../lib/constants';
import VandyIcon from '../../assets/icons/vandy.svg';
import { toast } from "react-toastify";
import { useRef } from "react";
const cx = classNames.bind({ ...styles, ...commonStyles })

export const Home = () => {
    const { post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const emailRef = useRef(null);

    // this function fires when the user clicks on the 'Enter' button
    const onEnter = async () => {
        if(emailRef.current.value === '') toast('Please provide your email to enter.');
        else {
            try {
                const res = await post({ route: "/auth/magiclogin", params: { destination: emailRef.current.value} })
                if (res.success) {
                    toast("Magic link sent! Please check your email and click the link to proceed")
                } else {
                    toast("Error sending magic link")
                }
            } catch (err) {
                toast("Error sending magic link")
            }
        }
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