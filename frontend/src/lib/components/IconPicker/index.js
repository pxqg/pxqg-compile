import { useState } from 'react';
import { searchIcons } from '../../util';
import Select from 'react-select';
import SearchIcon from '../../../assets/icons/search.svg';
import { TEXT, EDIT_SESSION_ROW_SELECT_STYLE, ICON_TYPE } from '../../constants';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import { useDebounce } from '../../hooks';
import { HuePicker } from 'react-color';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// This component is the icon picker used in the EditSession page
export const IconPicker = (props) => {
    const {
        className,
        actionId,
        editAction = () => undefined,
        getActions = () => undefined,
    } = props;

    const [iconType, setIconType] = useState(ICON_TYPE.FILLED);
    const [icons, setIcons] = useState([]);
    const [iconColor, setIconColor] = useState('#000000');

    return <div className={cx(commonStyles.defaultFloatingDiv, styles.wrapper, className)} data-testid={`IconPicker-wrapper-${actionId}`}>
        <div className={cx(styles.searchWrapper)} data-testid='IconPicker-search-wrapper'>
            <img src={SearchIcon} className={cx(styles.searchIcon)} data-testid='IconPicker-search-icon'/>
            <input 
                className={cx(styles.searchInput)}
                placeholder={TEXT.SEARCH}
                onChange={useDebounce(e => setIcons(searchIcons(e.target.value)), 1000, [])}
                data-testid='IconPicker-search-input'
            />
        </div>
        <div className={cx(styles.iconTypeWrapper)} data-testid='IconPicker-type-wrapper'>
            <Select
                placeHolder={TEXT.ICON_TYPE}
                styles={EDIT_SESSION_ROW_SELECT_STYLE}
                options={Object.entries(ICON_TYPE).map(([_, val]) => ({ label: val, value: val }))}
                value={{ label: iconType, value: iconType }}
                onChange={({ value }) => setIconType(value)}
                isMulti={false}
            />
        </div>
        <div className={cx(styles.colorSelector)} data-testid='IconPicker-color-wrapper'>
            <HuePicker
                color={iconColor}
                width='100%'
                onChange={curColor => setIconColor(curColor.hex)}
            />
        </div>
        <div className={cx({ [styles.searchResults]: icons?.length })} data-testid='IconPicker-icons-wrapper'>
            {icons.map(icon => <span 
                    key = {icon}
                    className={cx(`material-icons${iconType === 'filled' ? '' : '-' + iconType}`)} 
                    style={{color: iconColor}} 
                    onClick={async () => {
                        await editAction({ actionId, type: iconType, color: iconColor, icon });
                        await getActions();
                    }}
                    data-testid={`IconPicker-icon-${icon}`}
                >
                    {icon}
                </span>
            )}
        </div>
    </div>
};

IconPicker.propTypes = {
    className: PropTypes.string, // custom className of the wrapper
    actionId: PropTypes.string.isRequired, // unique id of the action
    editAction: PropTypes.func, // function that edits an action
    getActions: PropTypes.func, // function that gets all actions after editting an action
}