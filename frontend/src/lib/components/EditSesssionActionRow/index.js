import styles from './index.module.css';
import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import { TEXT } from '../../constants';
import { ActionEditor } from '../ActionEditor';
import { useActions } from '../../hooks';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component is a row that contains all actions of a session in the EditSession page
export const EditSessionActionRow = (props) => {
    const {
        label = TEXT.ACTIONS,
        className,
    } = props;
    const { actions, addAction, editAction, deleteAction, getActions } = useActions();
    
    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper, className)} data-testid='EditSessionActionRow-wrapper'>
        <div className={cx(styles.label)} data-testid='EditSessionActionRow-label'>{label}</div>
        <div className={cx(styles.actions)} data-testid='EditSessionActionRow-actions-wrapper'>
            {actions?.map(action => <ActionEditor
                action={action}
                editAction={editAction}
                deleteAction={deleteAction}
                getActions={getActions}
                key={action?.action_id}
            />)}
            <div className={cx(styles.addAction)} onClick={addAction} data-testid='EditSessionActionRow-add-action'>
                {TEXT.ADD}
            </div>
        </div>
    </div>
};

EditSessionActionRow.propTypes = {
    label: PropTypes.string, // label of the row
    className: PropTypes.string, // custom className of the wrapper
};