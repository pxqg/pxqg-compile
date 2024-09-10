import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import PropTypes from 'prop-types';
import { usePrompts } from '../../hooks';
const cx = classNames.bind({ ...commonStyles, ...styles });

// One row of the pixel info records on the editSession screen
export const AddPrompt = (props) => {
    const {
        addPrompt
    } = props;    

    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper)} onClick={addPrompt}>
        Add a Prompt
    </div>;
};

AddPrompt.propTypes = {
    //pixel: PropTypes.object.isRequired, // the pixel info
    //deletePixel: PropTypes.func, // fetch call that deletes the pixel
}