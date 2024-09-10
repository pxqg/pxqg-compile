import classNames from 'classnames/bind';
import React, { useState } from 'react';
import UnmuteIcon from '../../../assets/icons/unmute.svg';
import MuteIcon from '../../../assets/icons/mute.svg';
import { useLiveVideo, useSessionVideo, useWindowSize } from '../../hooks';
import styles from './index.module.css';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component contains the video element and the mute/unmute img element for a LiveSession page of the video type
export const LiveSessionVideo = React.forwardRef((props, videoRef) => {
    const {
        socket
    } = props;
    const { url } = useSessionVideo();
    const isSmall = useWindowSize()?.width < 700;
    const { onPlay, isResearcher } = useLiveVideo({ socket, videoRef });
    const [muted, setMuted] = useState(true);

    return <>
        <video
            className={cx(styles.video, { [styles.small]: isSmall })}
            ref={videoRef}
            src={url}
            controls={isResearcher}
            onPlay={onPlay}
            onPause={onPlay}
            muted={isResearcher ? true : muted}
            crossOrigin='anonymous'
            data-testid='LiveSessionVideo-video'
        >
            Your browser does not support HTML5 video.
        </video>
        {!isResearcher && <img src={muted ? UnmuteIcon : MuteIcon} className={cx(styles.icon)} onClick={() => !isResearcher && setMuted(prev => !prev)} data-testid='LiveSessionVideo-mute'/>}
    </>;
});

LiveSessionVideo.propTypes = {
    socket: PropTypes.object.isRequired // the socket io instance
}