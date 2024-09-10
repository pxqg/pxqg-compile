import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import TextareaAutosize from 'react-textarea-autosize';
import { getTimeToYYYYMMDDHHMM } from '../../util';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// This component visualizes one message in the chat box
export const Message = (props) => {
    const {
        message
    } = props;
    const { message: content, time, name } = message;
    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper)} data-testid='Message-wrapper'>
        <div className={cx(styles.meta)} data-testid='Message-meta-wrapper'>
            <div className={cx(styles.username)} data-testid='Message-name'>{name}</div>
            <div className={cx(styles.time)} data-testid='Message-time'>{getTimeToYYYYMMDDHHMM(time)}</div>
        </div>
        <TextareaAutosize
            className={cx(styles.message)}
            value={content}
            readOnly
        />
    </div>;
};

Message.propTypes = {
    message: PropTypes.object.isRequired, // an object containing the message, the time and the user who sends the message
}