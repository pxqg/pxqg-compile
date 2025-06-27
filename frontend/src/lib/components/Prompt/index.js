import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import TrashIcon from '../../../assets/icons/delete.svg';
import { useDebounce } from '../../hooks';
import { getTimeToYYYYMMDDHHMM } from '../../util';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// One row of a prompt on the editSession screen
export const Prompt = (props) => {
    const {
        prompt,
        deletePrompt = () => undefined,
        editPrompt = () => undefined,
    } = props;
    const { time, duration, prompt: promptContent, prompt_id: promptId } = prompt;

    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper)}>
        <div className={cx(styles.infoWrapper)}>
            <div className={cx(styles.timeWrapper)}>
                <span>Timestamp in hh:mm:ss: </span>
                <input
                    className={cx(styles.timestampInput)}
                    defaultValue={time}
                    onChange={useDebounce(e => editPrompt({ time: e.target.value, promptId }), 1000, [])}
                />
            </div>
            <div className={cx(styles.durationWrapper)}>
                <span>Duration in seconds:</span>
                <input
                    className={cx(styles.durationInput)}
                    defaultValue={duration || 0}  
                    onChange={useDebounce(e => editPrompt({ duration: e.target.value, promptId }), 1000, [])}
                />
            </div>
            <div className={cx(styles.promptWrapper)}>
                <span>Prompt: </span>
                <input
                    className={cx(styles.promptInput)}
                    defaultValue={promptContent}
                    onChange={useDebounce(e => editPrompt({ prompt: e.target.value, promptId }), 1000, [])}
                />
            </div>
        </div>
        <div className={cx(styles.operatorWrapper)}>
            <img src={TrashIcon} className={cx(styles.deletePrompt)} onClick={() => deletePrompt({ promptId })}/>
        </div>
    </div>;
};