import styles from './index.module.css';
import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import Select from 'react-select';
import { EDIT_SESSION_ROW_SELECT_STYLE } from '../../../lib/constants';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component is a row containing a select dropdown in the EditSession page
export const EditSessionSelectRow = (props) => {
    const {
        label,
        placeholder,
        className,
        isMulti = true,
        defaultValue,
        value,
        onChange = () => undefined,
        options = []
    } = props;
    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper, className)} data-testid='EditSessionSelectRow-wrapper'>
        <div className={cx(styles.label)} data-testid='EditSessionSelectRow-label'>{label}</div>
        <div className={cx(styles.selectWrapper)} data-testid='EditSessionSelectRow-select'>
            <Select
                styles={EDIT_SESSION_ROW_SELECT_STYLE}
                placeholder={placeholder}
                options={options}
                defaultValue={defaultValue}
                value={value}
                isMulti={isMulti}
                onChange={onChange}
                menuShouldScrollIntoView={true}
                key={Math.random()}
            />
        </div>
    </div>
};

EditSessionSelectRow.propTypes = {
    label: PropTypes.string, // label of the row
    placeholder: PropTypes.string, // placeholder of the dropdown select
    className: PropTypes.string, // custom className of the wrapper element
    isMulti: PropTypes.bool, // if the dropdown select is a multi select
    defaultValue: PropTypes.oneOfType([
        PropTypes.array,
        PropTypes.object
    ]), // default value of the dropdown select
    value: PropTypes.oneOfType([
        PropTypes.array,
        PropTypes.object
    ]), // controlled selected value of the dropdown select
    onChange: PropTypes.func, // function that is called when the selection of the dropdown select is changed
    options: PropTypes.array, // options of the dropdown select
}