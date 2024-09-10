import classNames from 'classnames/bind';
import styles from './index.module.css';
import ReactTooltip from 'react-tooltip';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component is the action icon on the live session screen
export const Action = (props) => {
    const {
        action,
        onClick = () => undefined
    } = props;

    const { color, icon, name, action_id: actionId, type } = action;

    return <>
        <div className={cx(styles.action)} onClick={() => onClick(name)} data-testid='action-wrapper'>
            <span 
                className={`material-icons${type === 'filled' ? '' : '-' + type}`}
                style={{color}}
                data-tip={name}
                data-for={actionId}
                data-iscapture='true'
                data-testid='action-icon'
            >{icon}</span>
        </div>
        <ReactTooltip
            place='top'
            type='dark'
            effect='solid'
            id={actionId}
        />
    </>
};

Action.propTypes = {
    action: PropTypes.object, // the object that contains info about this action
    onClick: PropTypes.func, // callback that is invoked when the action is clicked
}