import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../../index.module.css';
import TrashIcon from '../../../assets/icons/delete.svg';
import { getTimeToYYYYMMDDHHMM } from '../../util';
import PropTypes from 'prop-types';
const cx = classNames.bind({ ...commonStyles, ...styles });

// One row of the pixel info records on the editSession screen
export const Pixel = (props) => {
    const {
        pixel,
        deletePixel = () => undefined,
    } = props;
    const { time, name, color, x, y, pixel_id: pixelId } = pixel;

    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper)} data-testid='Pixel-wrapper'>
        <div className={cx(styles.meta)} data-testid='Pixel-meta-wrapper'>
            <div className={cx(styles.username)} data-testid='Pixel-name'>{name}</div>
            <div className={cx(styles.time)} data-testid='Pixel-time'>{getTimeToYYYYMMDDHHMM(time)}</div>
        </div>
        <div
            className={cx(styles.pixelWrapper)}
            data-testid='Pixel-info-wrapper'
        >
            <span className={cx(styles.pixelInfo)} data-testid='Pixel-x'>{`x: ${x}`}</span>
            <span className={cx(styles.pixelInfo)} data-testid='Pixel-y'>{`y: ${y}`}</span>
            <span className={cx(styles.pixelInfo)} data-testid='Pixel-color-span'>{`color: ${color}`}</span>
            <div className={cx(styles.pixelColor)} style={{backgroundColor: color}} data-testid='Pixel-color-div'></div>
        </div>
        <img src={TrashIcon} className={cx(styles.delete)} onClick={() => deletePixel({ pixelId })} data-testid='Pixel-delete'/>
    </div>;
};

Pixel.propTypes = {
    pixel: PropTypes.object.isRequired, // the pixel info
    deletePixel: PropTypes.func, // fetch call that deletes the pixel
}