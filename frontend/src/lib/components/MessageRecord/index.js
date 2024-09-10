import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import TextareaAutosize from 'react-textarea-autosize';
import EditIcon from '../../../assets/icons/pen.svg';
import TrashIcon from '../../../assets/icons/delete.svg';
import { useState } from 'react';
import { getTimeToYYYYMMDDHHMM } from '../../util';
import { useDebounce } from '../../hooks';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// One message shown in the chat box of the editSession page
export const MessageRecord = (props) => {
    const {
        messageRecord,
        editMessage = () => undefined,
        deleteMessage = () => undefined,
    } = props;
    const { message, time, name, message_id: messageId } = messageRecord;
    const [editting, setEditting] = useState(false);

    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper)} data-testid='MessageRecord-wrapper'>
        <div className={cx(styles.meta)} data-testid='MessageRecord-meta-wrapper'>
            <div className={cx(styles.username)} data-testid='MessageRecord-name'>{name}</div>
            <div className={cx(styles.time)} data-testid='MessageRecord-time'>{getTimeToYYYYMMDDHHMM(time)}</div>
        </div>
        <TextareaAutosize
            className={cx(styles.message)}
            defaultValue={message}
            readOnly={!editting}
            onChange={useDebounce(e => {
                editMessage({ messageId, message: e.target.value });
                setEditting(false);
            }, 1000, [])}
        />
        <img src={EditIcon} className={cx(styles.icon, styles.edit)} onClick={() => setEditting(true)} data-testid='MessageRecord-edit'/>
        <img src={TrashIcon} className={cx(styles.icon, styles.delete)} onClick={() => deleteMessage({ messageId })} data-testid='MessageRecord-delete'/>
    </div>;
};

MessageRecord.propTypes = {
    messageRecord: PropTypes.object.isRequired, // info about this message record
    editMessage: PropTypes.func, // fetch call that edits the message record
    deleteMessage: PropTypes.func, // fetch call that deletes the message record
}