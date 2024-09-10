import styles from './index.module.css';
import classNames from 'classnames/bind';
import commonStyles from '../../../index.module.css';
import { useRef } from 'react';
import { useSessionVideo } from '../../hooks';
import UploadIcon from '../../../assets/icons/upload.svg';
import { TEXT } from '../../constants';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component is the row for file upload in the EditSession page
export const EditSessionFileRow = (props) => {
    const {
        label = TEXT.SOURCE,
        className,
    } = props;

    const { onUpload, name, url } = useSessionVideo();
    const fileRef = useRef();


    return <div className={cx(commonStyles.defaultFontFamily, styles.wrapper, className)} data-testid='EditSessionFileRow-wrapper'>
        <div className={cx(styles.label)} data-testid='EditSessionFileRow-label'>{label}</div>
        <div className={cx(commonStyles.defaultFontFamily, styles.file)} data-testid='EditSessionFileRow-file-wrapper'>
            {name 
                ? <a href={url} className={cx(styles.name)} target="_blank" data-testid='EditSessionFileRow-name'>{name}</a>
                : <span className={cx(styles.name)} data-testid='EditSessionFileRow-placeholder'>{'upload file'}</span>}
            <img className={cx(styles.uploadIcon)} src={UploadIcon} onClick={() => fileRef.current.click()} data-testid='EditSessionFileRow-upload'/>
        </div>
        <input
            className={cx(styles.input)}
            type='file'
            accept='.mp4'
            ref={fileRef}
            onChange={onUpload}
            data-testid='EditSessionFileRow-file'
        />
    </div>
};

EditSessionFileRow.propTypes = {
    label: PropTypes.string, // label of the row
    className: PropTypes.string, // custom className of the wrapper
}