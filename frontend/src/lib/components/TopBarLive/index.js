import classNames from 'classnames/bind';
import styles from './index.module.css';
import { useWindowSize } from '../../hooks';
import { WINDOW_TYPE } from '../../../lib/constants';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// The top navigation bar of a live session
export const TopBarLive = (props) => {
    const {
        caption,
    } = props

    const { width, type } = useWindowSize();
    const isMobile = type === WINDOW_TYPE.MOBILE;
    const navigate = useNavigate();

    return <div className={cx(styles.container)} data-testid='TopBarLive-wrapper'>
        <span 
            className={cx(styles.caption, {
                [styles.smallCaption]: width < 460 && !isMobile,
                [styles.mobile]: isMobile
            })}
            data-testid='TopBarLive-caption'
        >
            {caption}
        </span>
        <span className={cx(styles.exit)} onClick={() => navigate(-1)} data-testid='TopBarLive-exit'>Exit</span>
    </div>;
};

TopBarLive.propTypes = {
    caption: PropTypes.string, // caption of the top bar
}