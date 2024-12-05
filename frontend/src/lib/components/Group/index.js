import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import styles from './index.module.css';
import PenIcon from '../../../assets/icons/pen.svg';
import TrashIcon from '../../../assets/icons/trash.svg';
import { useEffect, useRef, useState } from 'react';
import { useDebounce } from '../../hooks';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...styles, ...commonStyles });

// One single group in the left sidebar of the /dashboard page
export const Group = ( props) => {
    const {
        groupId,
        title,
        selected = false,
        className,
        onClick,
        onEdit,
        onDelete,
    } = props;

    const [editting, setEditting] = useState(false);
    const titleRef = useRef();
    const editIconRef = useRef();
    const deleteIconRef = useRef();
    const debouncedOnEdit = useDebounce(() => {
        setEditting(false);
        onEdit(titleRef.current.value);
    }, 1000, []);

    const shouldInvokeOnClick = (e) => {
        if(editting && titleRef.current.contains(e.target)) return false;
        return !editIconRef.current.contains(e.target) && !deleteIconRef.current.contains(e.target);
    }

    useEffect(() => {
        const resetEditting = (e) => !titleRef.current.contains(e.target) && setEditting(false);
        if(editting) window.addEventListener('mousedown', resetEditting);
        return () => window.removeEventListener('mousedown', resetEditting);
    }, [editting]);

    return <div
        className={cx(styles.group, commonStyles.defaultFontFamily, className, {
            [styles.selected]: selected,
        })}
        onClick={e => shouldInvokeOnClick(e) && onClick()}
        key={groupId}
        data-testid={`group-wrapper-${groupId}`}
    >
        <input
            className={cx(styles.title, {
                [styles.selected]: selected,
                [styles.editting]: editting
            })}
            defaultValue={title}
            ref={titleRef}
            readOnly={!editting}
            onChange={debouncedOnEdit}
            data-testid={`group-title-${groupId}`}
        />
        <img
            src={PenIcon}
            className={cx(styles.icon, styles.leftmostIcon)}
            onClick={() => setEditting(true)}
            ref={editIconRef}
            data-testid={`group-edit-${groupId}`}
        />
        <img
            src={TrashIcon}
            className={cx(styles.icon)}
            onClick={onDelete}
            ref={deleteIconRef}
            data-testid={`group-delete-${groupId}`}
        />
    </div>
}

Group.propTypes = {
    groupId: PropTypes.string.isRequired, // id of the group
    title: PropTypes.string, // title of the group 
    selected: PropTypes.bool, // whether the group is selected
    className: PropTypes.string, // customized class of the group wrapper
    onClick: PropTypes.func.isRequired, // callback when the group is clicked
    onEdit: PropTypes.func.isRequired, // callback when the edit icon is clicked
    onDelete: PropTypes.func.isRequired, // callback when the title is changed
}