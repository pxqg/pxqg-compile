import Plus from '../../../assets/icons/plus.svg';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import { useWindowSize } from '../../hooks';
import { TEXT } from '../../constants';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// The 'plus' button that creates a new session
export const AddSession = (props) => {
    const {
        className,
        onClick
    } = props;
    const { width } = useWindowSize();

    return <div className={cx(styles.container, className)} data-testid='AddSession-wrapper'>
        <div
            className={cx(styles.block, commonStyles.defaultFloatingDiv, { [styles.small]: width < 800 })}
            onClick={onClick}
            data-testid='AddSession-icon-wrapper'
        >
            <img src={Plus} className={cx(styles.plus)} data-testid='AddSession-icon'/>
        </div>
        <p className={cx(styles.text, commonStyles.defaultFontFamily)} data-testid='AddSession-text'>{TEXT.CREATE_SESSION}</p>
    </div>
}

AddSession.propTypes = {
    classNames: PropTypes.string, // custom class of the wrapper
    onClick: PropTypes.func, // onClick handler for the image wrapper
}