import Trash from '../../../assets/icons/trash.svg';
import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import styles from './index.module.css';
import { useWindowSize } from '../../hooks';
import { getSessionIcon } from '../../util';
import { useRef } from 'react';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// One session block on the dashboard page
export const Session = (props) => {
    const {
        className,
        onSelect,
        onDelete,
        title,
        type,
        sessionId,
        disableDelete,
    } = props;
    const { width } = useWindowSize();
    const trashIconRef = useRef();

    return <div className={cx(styles.container, className)} key={sessionId} data-testid={`Session-wrapper-${sessionId}`}>
        <div
            className={cx(styles.block, commonStyles.defaultFloatingDiv, { [styles.small]: width < 800 })}
            onClick={e => !trashIconRef?.current?.contains(e.target) && onSelect(sessionId)}
            data-testid={`Session-icon-wrapper-${sessionId}`}
        >
            <img src={getSessionIcon(type)} className={cx(styles.plus)} data-testid={`Session-icon-${sessionId}`}/>
            {!disableDelete && <img 
                src={Trash} 
                className={cx(styles.trash, { [styles.small]: width < 800 })}
                onClick={() => onDelete(sessionId)}
                ref={trashIconRef}
                data-testid={`Session-delete-${sessionId}`}
            />}
        </div>
        <p className={cx(styles.text, commonStyles.defaultFontFamily)} data-testid={`Session-title-${sessionId}`}>{title}</p>
    </div>
};

Session.propTypes = {
    className: PropTypes.string, // custom className of the wrapper
    onSelect: PropTypes.func, // callback for selecting the session
    onDelete: PropTypes.func, // callback for deleting the session
    title: PropTypes.string, // title of the session
    type: PropTypes.string, // type of the session, one of 'video', 'stream', 'chat'
    sessionId: PropTypes.string, // unique id of the session
    disableDelete: PropTypes.bool, // whether the session is able to be deleted
}