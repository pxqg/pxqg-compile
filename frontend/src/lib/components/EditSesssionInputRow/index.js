import styles from './index.module.css';
import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

export const EditSessionInputRow = (props) => {
    const {
        label,
        className,
        placeholder,
        defaultValue,
        onChange = () => undefined
    } = props;
    
    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper, className)} data-testid='EditSessionInputRow-wrapper'>
        <div className={cx(styles.label)} data-testid='EditSessionInputRow-label'>{label}</div>
        <input
            className={cx(commonStyles.defaultFontFamily, styles.input)}
            placeholder={placeholder}
            defaultValue={defaultValue}
            onChange={onChange}
            data-testid='EditSessionInputRow-input'
            key={Math.random()}
        />
    </div>
};

EditSessionInputRow.propTypes = {
    label: PropTypes.string, // label of the row
    className: PropTypes.string, // custom className of the wrapper
    placeholder: PropTypes.string, // placeholder of the input element
    defaultValue: PropTypes.string, // defaultValue of the input element
    onChange: PropTypes.func, // listener to the onChange event of the input element
}