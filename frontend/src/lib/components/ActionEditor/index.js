import classNames from 'classnames/bind';
import { useState } from 'react';
import styles from './index.module.css';
import DeleteIcon from '../../../assets/icons/delete.svg';
import { useDebounce, useScreenBlocker } from '../../hooks';
import { IconPicker } from '../IconPicker';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// Action editor for the session edit page
export const ActionEditor = (props) => {
    const {
        action,
        editAction = () => undefined,
        deleteAction = () => undefined,
        getActions = () => undefined,
    } = props;
    const { name, color, icon, type, action_id: actionId } = action;
    const { setShowBlocker } = useScreenBlocker({ callback: () => setShowSelector(false) });
    const [showDelete, setShowDelete] = useState(false);
    const [showSelector, setShowSelector] = useState(false);

    return <div
            className={cx(styles.wrapper)}
            onMouseOver={() => setShowDelete(true)}
            onMouseOut={() => setShowDelete(false)}
            data-testid='ActionEditor-wrapper'
        >
        <div className={cx(styles.selectionWrapper)} data-testid={`ActionEditor-action-wrapper-${actionId}`}>
            <span 
                className={cx(styles.icon, `material-icons${type === 'filled' ? '' : '-' + type}`)} 
                style={{color}} 
                onClick={() => {
                    setShowSelector(prev => !prev);
                    setShowBlocker(true);
                }}
                data-testid='ActionEditor-action-icon'
            >
                {icon}
            </span>
            <input 
                className={cx(styles.actionName)}
                defaultValue={name}
                onChange={useDebounce(e => editAction({ actionId, name: e.target.value }), 1000, [])}
                data-testid='ActionEditor-action-name'
            />
            <img
                src={DeleteIcon}
                className={cx(styles.icon, styles.delete, {[styles.show]: showDelete})}
                onClick={() => deleteAction({ actionId })}
                data-testid='ActionEditor-delete'
            />
        </div>
        {showSelector && <IconPicker
            editAction={editAction}
            getActions={getActions}
            actionId={actionId}
        />}       
    </div>
};

ActionEditor.propTypes = {
    action: PropTypes.object.isRequired, // info of the action
    editAction: PropTypes.func, // function that edits the action
    deleteAction: PropTypes.func, // function that deletes the action
    getActions: PropTypes.func, // function that retrieves all actions of a session
};