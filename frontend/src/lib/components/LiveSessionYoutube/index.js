import classNames from 'classnames/bind';
import React, { useEffect, useMemo, useRef } from 'react';
import YouTube from 'react-youtube';
import { useLiveYoutube, usePrompts, useSession } from '../../hooks';
import styles from './index.module.css';
import PropTypes from 'prop-types';
import { getPromptsMap } from '../../util';
const cx = classNames.bind(styles);

export const LiveSessionYoutube = React.forwardRef((props, { videoRef, videoWrapperRef }) => {
    const {
        socket,
        sendMessage
    } = props;
    const { source } = useSession();
    const { isResearcher, updateVideoStatus } = useLiveYoutube({ socket, videoRef });
    const { prompts } = usePrompts();
    const currentTimeRef = useRef(0);
    const promptsMapRef = useRef();
    const hasPromptUpdatedRef = useRef(false);

    useEffect(() => {
        if(prompts?.length !== 0 && !hasPromptUpdatedRef.current) {
            promptsMapRef.current = getPromptsMap(prompts);
            hasPromptUpdatedRef.current = true;
        }
    }, [prompts]);

    const onYoutubeReady = (e) => {
        videoRef.current = e.target;
        if(isResearcher) {
            const iframe = e.target.getIframe().contentWindow;
            window.addEventListener("message", function(event) {
                if (event.source === iframe) {
                    const data = JSON.parse(event.data);
                    if(data.event === 'infoDelivery' && data.info && data.info.currentTime) {
                        const currentTime = data.info.currentTime;
                        currentTimeRef.current = currentTime;
                        const floorCurrentTime = Math.floor(currentTime);
                        if(promptsMapRef.current?.has(floorCurrentTime)) {
                            const { prompt, duration } = promptsMapRef.current?.get(floorCurrentTime);
                            videoRef.current?.pauseVideo();
                            if (isResearcher){
                                sendMessage({ message: prompt });
                            }
                            updateVideoStatus({ paused: true, currentTime });
                            promptsMapRef.current?.delete(floorCurrentTime);
                            if (duration > 0) {
                                setTimeout(() => {
                                    videoRef.current?.playVideo();
                                    updateVideoStatus({ paused: false, currentTime: videoRef.current?.getCurrentTime() });
                                }, duration * 1000);
                            }
                        }
                    }
                    else if(data.event === 'onStateChange' && data.info) {
                        // playing
                        if(data.info === 1) updateVideoStatus({ paused: false, currentTime: currentTimeRef.current });
                        // paused
                        else if(data.info === 2) updateVideoStatus({ paused: true, currentTime: currentTimeRef.current });
                    }
                }
            });
        }
    }

    return <>
        <YouTube
            className={cx(styles.youtube)}
            videoId={source?.split('v=')[1]}
            opts={{
                width: `${videoWrapperRef?.current?.offsetWidth}px`,
                height: `${(Math.min(600, videoWrapperRef?.current?.offsetWidth * 0.6))}px`,
                playerVars: {
                    modestbranding: 1,
                    enablejsapi: 1,
                    // playsinline: isSmall ? 1 : 0,
                }
            }}
            onReady={onYoutubeReady}
        />
    </>
});

LiveSessionYoutube.propTypes = {
    socket: PropTypes.object.isRequired, // the socket io instance
}