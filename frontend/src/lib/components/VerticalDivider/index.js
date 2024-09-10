import styles from './index.module.css';
import classNames from 'classnames/bind';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// A vertical separation line
export const VerticalDivider = (props) => {
    const {
        className,
    } = props;

    return <div 
        className={cx(styles.verticalLine, className)}
        data-testid='VerticalDivider'
    ></div>
};

VerticalDivider.propTypes = {
    classNames: PropTypes.string, // custom classname
}