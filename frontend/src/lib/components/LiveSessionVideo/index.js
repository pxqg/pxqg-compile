import classNames from 'classnames/bind';
import React, { useState, useEffect, useRef } from 'react';
import UnmuteIcon from '../../../assets/icons/unmute.svg';
import MuteIcon from '../../../assets/icons/mute.svg';
import { useLiveVideo, useSessionVideo, useWindowSize, usePrompts } from '../../hooks';
import styles from './index.module.css';
import PropTypes from 'prop-types';
import { getPromptsMap } from '../../util';
const cx = classNames.bind(styles);

// This component contains the video element and the mute/unmute img element for a LiveSession page of the video type
export const LiveSessionVideo = React.forwardRef((props, videoRef) => {
    const {
        socket,
        sendMessage,
        sessionId
    } = props;
    const { url } = useSessionVideo();
    const isSmall = useWindowSize()?.width < 700;
    const { onPlay, isResearcher, updateVideoStatus } = useLiveVideo({ socket, videoRef });
    const [muted, setMuted] = useState(true);
    const { prompts } = usePrompts();
    const promptsMapRef = useRef();
    const hasPromptUpdatedRef = useRef(false);

    // function to check for prompts at the current video time
    const checkForPrompts = () => {
        const currentTime = videoRef.current.currentTime;
        const floorCurrentTime = Math.floor(currentTime);

        if(promptsMapRef.current?.has(floorCurrentTime)) {
            const { prompt, duration } = promptsMapRef.current.get(floorCurrentTime);
            videoRef.current?.pause();
            if (isResearcher) {
                sendMessage({ message: prompt });
            }
            // Emit to enable reaction buttons
            socket?.emit('allowButtonClicks', { sessionId });
            updateVideoStatus({ paused: true, currentTime });
            promptsMapRef.current?.delete(floorCurrentTime);
            if (duration > 0) {
                setTimeout(() => {
                    // Emit to disable reaction buttons
                    socket?.emit('disableButtonClicks', { sessionId });
                    videoRef.current?.play();
                    updateVideoStatus({ paused: false, currentTime: videoRef.current?.currentTime });
                }, duration * 1000);
            }
        }
    }

    // updates promptMapRef when prompts change
    useEffect(() => {
        if(prompts?.length !== 0 && !hasPromptUpdatedRef.current) {
            promptsMapRef.current = getPromptsMap(prompts);
            hasPromptUpdatedRef.current = true;
        }
    }, [prompts]);

    // set up timeupdate event listener, checking prompts at appropriate times
    useEffect(() => {
        if (!videoRef?.current) return

        const video = videoRef.current

        const handleTimeUpdate = () => {
            checkForPrompts();
        }
        
        video.addEventListener("timeupdate", handleTimeUpdate);

        return () => {
            video.removeEventListener("timeupdate", handleTimeUpdate);
        }
    }, [checkForPrompts])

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
        {!isResearcher && <img src={muted ? UnmuteIcon : MuteIcon} alt = "mute" className={cx(styles.icon)} onClick={() => !isResearcher && setMuted(prev => !prev)} data-testid='LiveSessionVideo-mute'/>}
    </>;
});

LiveSessionVideo.propTypes = {
    socket: PropTypes.object.isRequired // the socket io instance
}