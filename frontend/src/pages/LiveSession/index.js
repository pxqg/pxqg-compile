import { useEffect, useRef, useState} from "react";
import SendIcon from '../../assets/icons/sendMessage.svg';
import TextareaAutosize from 'react-textarea-autosize';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import { useActions, useAuth, useLiveMessages, useSession, useSocketIO, useWindowSize, useClickToggle, useButtonsToggle } from "../../lib/hooks";
import { TopBarLive } from "../../lib/components/TopBarLive";
import { Action } from "../../lib/components/Action";
import { Message } from "../../lib/components/Message";
import { SESSION_TYPE, USER_TYPE } from "../../lib/constants";
import { LiveSessionVideo } from "../../lib/components/LiveSessionVideo";
import { useParams } from "react-router-dom";
import { getPercentage } from "../../lib/util";
import { LiveSessionYoutube } from "../../lib/components/LiveSessionYoutube";
import { LiveSessionChat } from "../../lib/components/LiveSessionChat";
const cx = classNames.bind(styles);

export const LiveSession = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { auth: { name, type } } = useAuth({ checkCookie: true, navigateIfNoCookie: false });
    const { title, type: sessionType, track } = useSession();
    const socket = useSocketIO();
    const { messages, sendMessage } = useLiveMessages(socket);
    const { actions } = useActions();
    const isSmall = useWindowSize()?.width < 700;
    const textAreaRef = useRef();
    const messagesRef = useRef();
    const videoRef = useRef();
    const videoBlockerRef = useRef();
    const videoWrapperRef = useRef();
    const [clickMarkers, setClickMarkers] = useState([])
    const { allowClicks, participantClicksAllowed,  toggleParticipantClicks, isResearcher } = useClickToggle(socket);
    const reactionsAllowed = useButtonsToggle(socket);

    useEffect(() => {
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }, [messages]);

    useEffect(() => {
        if (!socket || !sessionId) return;
        const handleStartSession = ({ sessionId: incomingId }) => {
            if (incomingId === sessionId && videoRef.current) {
                videoRef.current.muted = false;
                videoRef.current.play();
            }
        };
        socket.on('startSession', handleStartSession);
    }, [socket, sessionId]);

    const renderVideo = () => {
        if(sessionType === SESSION_TYPE.VIDEO) return <LiveSessionVideo socket={socket} sendMessage={sendMessage} ref={videoRef} sessionId={sessionId}/>;
        else if(sessionType === SESSION_TYPE.STREAM) return <LiveSessionYoutube socket={socket} sendMessage={sendMessage} ref={{ videoRef, videoWrapperRef }} />;
        else if(sessionType === SESSION_TYPE.CHAT) return <LiveSessionChat socket={socket} ref={videoRef}/>
        else return <></>
    }

    const captureClick = e => {
        // Disable clicks if not toggled
        if(!participantClicksAllowed) return;

        const { width: videoWidth, height: videoHeight, x: videoX, y: videoY } = videoBlockerRef.current.getBoundingClientRect();
        const x = getPercentage((e.clientX - videoX) / videoWidth);
        const y = getPercentage((e.clientY - videoY) / videoHeight);

        // Add click marker
        const newMarker = {id: Date.now(), x, y}
        setClickMarkers(prevMarkers => [...prevMarkers, newMarker])

        // Remove marker after 2 seconds
        setTimeout(() => {
            setClickMarkers(prevMarkers => prevMarkers.filter(marker => marker.id !== newMarker.id))
        }, 2000)
        
        if(sessionType === SESSION_TYPE.STREAM) {
            const content = { x, y, color: 'n/a', sessionId, name };
            socket.emit('clickVideo', content);
            return;
        }

        let canvas = document.createElement('canvas');
        canvas.crossOrigin = 'Anonymous';
        canvas.width = videoWidth;
        canvas.height = videoHeight;

        let ctx = canvas.getContext('2d');
        ctx.drawImage( videoRef.current, 0, 0, videoWidth, videoHeight );
        const pixel = ctx.getImageData(e.clientX - videoX, e.clientY - videoY, 1, 1);
        const data = pixel.data;
        const rgba = `rgba(${data[0]}, ${data[1]}, ${data[2]}, ${data[3] / 255})`;

        const content = { x, y, color: rgba, sessionId, name };
        ctx = null;
        canvas = null;
        socket.emit('clickVideo', content);
    }

    return <>
        <TopBarLive caption={title}/>
        <div className={cx(styles.wrapper)}>
            <div className={cx(styles.content, {[styles.small]: isSmall})}>
                <div className={cx(styles.video)} ref={videoWrapperRef}>
                    {renderVideo()}
                    {type === USER_TYPE.PARTICIPANT && track === 'yes' && 
                    <div className={cx(styles.videoBlocker)} onClick={captureClick} ref={videoBlockerRef}>
                        {clickMarkers.map(marker => (
                            <div key = {marker.id} className={cx(styles.marker)} style = {{left: `${marker.x}`, top: `${marker.y}`}}/>
                        ))}
                        </div>}
                </div>
                    <div className={cx(styles.actions)}>
                        {actions?.map(action => (
                            <Action
                            key={action.id}
                            action={action}
                            onClick={actionName => {
                                if (!reactionsAllowed) return;
                                sendMessage({ message: `${name} reacted with ${actionName}` });
                            }}
                            disabled={!reactionsAllowed}
                            />
                        ))}
                    </div>  
                {isResearcher && 
                <div className={cx(styles.researcherControls)}>
                    <label>
                        Allow Participant Clicks
                        <input
                            type = "checkbox"
                            checked = {allowClicks}
                            onChange = {toggleParticipantClicks}
                        />
                    </label>
                </div>}
            </div>
            <div className={cx(styles.chat, { [styles.small]: isSmall })}>
                <div className={cx(styles.messages)} ref={messagesRef}>
                    {messages?.map(message => <Message key = {message.id} message={message}/>)}
                </div>
                <div className={cx(styles.chatBox)}>
                    <TextareaAutosize
                        className={cx(styles.textArea)}
                        ref={textAreaRef}
                    />
                    <img src={SendIcon} alt = "Send message" className={cx(styles.sendIcon)} onClick={() => {
                        sendMessage({ message: textAreaRef.current.value });
                        textAreaRef.current.value = '';
                    }}/>
                </div>
            </div>
        </div>
    </>;
}