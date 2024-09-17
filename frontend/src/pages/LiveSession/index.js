import { useEffect, useRef } from "react";
import SendIcon from '../../assets/icons/sendMessage.svg';
import TextareaAutosize from 'react-textarea-autosize';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import { useActions, useAuth, useLiveMessages, useSession, useSocketIO, useWindowSize } from "../../lib/hooks";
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
    console.log(videoBlockerRef)
    const videoWrapperRef = useRef();

    useEffect(() => {
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }, [messages]);

    const renderVideo = () => {
        if(sessionType === SESSION_TYPE.VIDEO) return <LiveSessionVideo socket={socket} sendMessage={sendMessage} ref={videoRef}/>;
        else if(sessionType === SESSION_TYPE.STREAM) return <LiveSessionYoutube socket={socket} sendMessage={sendMessage} ref={{ videoRef, videoWrapperRef }} />;
        else if(sessionType === SESSION_TYPE.CHAT) return <LiveSessionChat socket={socket} ref={videoRef}/>
        else return <></>
    }

    const captureClick = e => {
        const { width: videoWidth, height: videoHeight, x: videoX, y: videoY } = videoBlockerRef.current.getBoundingClientRect();
        console.log(videoWidth)
        console.log(videoHeight)
        console.log(videoX)
        console.log(videoY)
        if(sessionType === SESSION_TYPE.STREAM) {
            const content = {
                x: getPercentage((e.clientX - videoX) / videoWidth),
                y: getPercentage((e.clientY - videoY) / videoHeight),
                color: 'n/a',
                sessionId,
                name
            };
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

        const content = {
            x: getPercentage((e.clientX - videoX) / videoWidth),
            y: getPercentage((e.clientY - videoY) / videoHeight),
            color: rgba,
            sessionId,
            name
        };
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
                    {type === USER_TYPE.PARTICIPANT && track === 'yes' && <div className={cx(styles.videoBlocker)} onClick={captureClick} ref={videoBlockerRef}></div>}
                </div>
                <div className={cx(styles.actions)}>
                    {actions?.map(action => <Action
                        action={action}
                        onClick={actionName => sendMessage({ message: `${name} reacted with ${actionName}` })}
                    />)}
                </div>
            </div>
            <div className={cx(styles.chat, { [styles.small]: isSmall })}>
                <div className={cx(styles.messages)} ref={messagesRef}>
                    {messages?.map(message => <Message message={message}/>)}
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