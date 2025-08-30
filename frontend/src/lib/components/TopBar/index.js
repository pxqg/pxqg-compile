import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import { useAuth, useFetch, useWindowSize } from '../../hooks';
import DeleteUserIcon from '../../../assets/icons/deleteForever.svg';
import ReactTooltip from 'react-tooltip';
import LogOutIcon from '../../../assets/icons/logOut.svg';
import { WINDOW_TYPE, TEXT, RESPONSE_STATUS } from '../../../lib/constants';
import { toast } from 'react-toastify';
const cx = classNames.bind({ ...styles, ...commonStyles });

// The top navigation bar
export const TopBar = () => {
    const { auth: { email, name }, removeCookie } = useAuth({ checkCookie: true });
    const { post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const isMobile = useWindowSize()?.type === WINDOW_TYPE.MOBILE;

    const onDeleteUser = () => {
        post({ route: '/deleteUser', params: { email }})
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) removeCookie({ key: 'refreshToken' });
                else toast('Error deleting user');
            })
            .catch(() => toast('Error deleting user'));
    }

    return <>
        <div className={cx(styles.container, { [styles.mobile]: isMobile })} data-testid='topbar-wrapper'>
            <span 
                data-testid='topbar-caption'
                className={cx(styles.caption, commonStyles.defaultFontFamily, { [styles.mobile]: isMobile })}
            >{`Hello, ${name}`}</span>
            {/* <img
                data-testid='topbar-delete-user'
                className={cx(styles.icon, styles.leftmostIcon, { [styles.mobile]: isMobile })}
                src={DeleteUserIcon}
                data-tip data-for='delete-user'
                onClick={onDeleteUser}
            /> */}
            <img
                data-testid='topbar-log-out'
                className={cx(styles.icon, styles.leftmostIcon, { [styles.mobile]: isMobile })}
                src={LogOutIcon}
                data-tip data-for='log-out'
                onClick={() => removeCookie({ key: 'refreshToken' })}
            />
        </div>
        <ReactTooltip id='delete-user' place='bottom' effect='solid'>{TEXT.DELETE_ACCOUNT}</ReactTooltip>
        <ReactTooltip id='log-out' place='bottom' effect='solid'>{TEXT.LOG_OUT}</ReactTooltip>
    </>
}