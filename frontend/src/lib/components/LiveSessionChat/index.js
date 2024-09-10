import classNames from 'classnames/bind';
import React, { useRef, useState } from 'react';
import UnmuteIcon from '../../../assets/icons/unmute.svg';
import MuteIcon from '../../../assets/icons/mute.svg';
import { useLiveVideoChat, useWindowSize } from '../../hooks';
import styles from './index.module.css';
import PropTypes from 'prop-types';
const cx = classNames.bind(styles);

// This component contains the video element and the mute/unmute img element for the LiveSession page
export const LiveSessionChat = React.forwardRef((props, videoRef) => {
    const {
        socket
    } = props;
    const isSmall = useWindowSize()?.width < 700;
    const [muted, setMuted] = useState(true);
    const streamRef = useRef();
    const { isResearcher } = useLiveVideoChat({ socket, videoRef, streamRef });

    return <>
        <video
            className={cx(styles.video, { [styles.small]: isSmall })}
            ref={videoRef}
            // controls={isResearcher}
            // onPlay={onPlay}
            // onPause={onPlay}
            // muted={isResearcher ? true : muted}
            crossOrigin='anonymous'
            muted={isResearcher ? true : muted}
            data-testid='LiveSessionChat-video'
        >
            Your browser does not support HTML5 video.
        </video>
        {!isResearcher && <img src={muted ? UnmuteIcon : MuteIcon} className={cx(styles.icon)} onClick={() => !isResearcher && setMuted(prev => !prev)} data-testid='LiveSessionChat-mute'/>}
    </>
});

LiveSessionChat.propTypes = {
    socket: PropTypes.object.isRequired // the socket io instance
}