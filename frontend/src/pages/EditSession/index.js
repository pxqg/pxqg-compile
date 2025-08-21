import LeftArrow from '../../assets/icons/leftArrow.svg';
import RightArrowIcon from '../../assets/icons/rightArrow.svg';
import { useDebounce, useMessages, usePixels, usePrompts, useSession, useSessionVideo, useWindowSize } from '../../lib/hooks';
import classNames from 'classnames/bind'
import { useNavigate, useParams } from 'react-router-dom';
import commonStyles from '../../index.module.css';
import styles from './index.module.css';
import { SESSION_TYPE, TEXT, TRACK_OPTIONS, WINDOW_TYPE } from '../../lib/constants';
import { useState } from 'react';
import { exportToCSV } from '../../lib/util';
import { Tabs } from '../../lib/components/Tabs';
import { Pixel } from '../../lib/components/Pixel';
import { MessageRecord } from '../../lib/components/MessageRecord';
import { EditSessionInputRow } from '../../lib/components/EditSesssionInputRow';
import { EditSessionSelectRow } from '../../lib/components/EditSesssionSelectRow';
import { EditSessionFileRow } from '../../lib/components/EditSesssionFileRow';
import { EditSessionActionRow } from '../../lib/components/EditSesssionActionRow';
import { AddPrompt } from '../../lib/components/AddPrompt';
import { Prompt } from '../../lib/components/Prompt';
const cx = classNames.bind({ ...commonStyles, ...styles });

export const EditSession = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const navigate = useNavigate();
    const { width, type: windowType } = useWindowSize();
    const [showEditBoard, setShowEditBoard] = useState(false);
    const [tab, setTab] = useState('Messages');
    const isSmall = windowType === WINDOW_TYPE.MOBILE || width < 850;

    const { editSessionInfo, title, scope, track, source, participants, selectedType, setSelectedType, setSource } = useSession();
    const { messages, editMessage, deleteMessage } = useMessages();
    const { pixels, deletePixel } = usePixels();
    const { prompts, deletePrompt, editPrompt, addPrompt } = usePrompts();
    const { deleteVideo } = useSessionVideo();
    const sourceOnChange = useDebounce(e => editSessionInfo({ source: e.target.value }), 1000, []);

    return <div className={cx(styles.container, { [styles.mobile]: windowType === WINDOW_TYPE.MOBILE })}>
        <div className={cx(styles.topBar)}>
            <img src={LeftArrow} className={cx(styles.leftArrow)} onClick={() => navigate('/dashboard')}/>
        </div>
        <div className={cx(styles.main)}>
            <div
                className={cx(styles.editBoardContainer, {
                    [styles.small]: isSmall,
                    [styles.hide]: isSmall && !showEditBoard
                })}
            >
                <div className={cx(styles.editBoard, { [styles.hide]: isSmall && !showEditBoard })}>
                    <div className={cx(styles.operations)}>
                        <div
                            className={cx(commonStyles.defaultButton, commonStyles.defaultFontFamily, styles.operation)}
                            onClick={() => navigate(`/liveSession/:${sessionId}`)}
                        >
                            {TEXT.START}
                        </div>
                    </div>
                    <div className={cx(commonStyles.defaultFloatingDiv, styles.edit)}>
                        <EditSessionInputRow
                            label={TEXT.TITLE}
                            className={cx(styles.editRow)}
                            placeholder={TEXT.SESSION_TITLE}
                            defaultValue={title}
                            onChange={useDebounce(e => editSessionInfo({ title: e.target.value }), 1000, [])}
                        />
                        <EditSessionSelectRow
                            label={TEXT.SCOPE}
                            placeholder={TEXT.EVERYONE}
                            className={cx(styles.editRow)}
                            options={participants?.map(({ email, name }) => ({ label: name, value: email }))}
                            defaultValue={scope}
                            onChange={selected => editSessionInfo({ scope: JSON.stringify(selected) })}
                        />
                        <EditSessionSelectRow
                            label={TEXT.TYPE}
                            className={cx(styles.editRow)}
                            options={Object.entries(SESSION_TYPE).map(([_, value]) => ({ label: value, value: value }))}
                            isMulti={false}
                            value={{ label: selectedType, value: selectedType }}
                            onChange={({ value }) => {
                                const fromVideo = selectedType === SESSION_TYPE.VIDEO;
                                const toVideo = value === SESSION_TYPE.VIDEO;
                                const toStream = value === SESSION_TYPE.STREAM;
                                const fromStream = selectedType === SESSION_TYPE.STREAM;

                                // always update type and local state
                                editSessionInfo({ type: value });
                                setSelectedType(value);
                                if (fromVideo && !toVideo) {
                                    // leaving VIDEO: delete S3 + clear DB
                                    deleteVideo();
                                    setSource('');
                                } else if (fromStream && !toStream) {
                                    // leaving STREAM: clear DB + local
                                    editSessionInfo({ source: '' });
                                    setSource('');
                                }
                                // else: entering VIDEO/STREAM from CHAT or other → source already empty; no action needed
                            }}
                        />
                        {selectedType === SESSION_TYPE.STREAM &&<EditSessionInputRow
                            label={TEXT.SOURCE}
                            className={cx(styles.editRow)}
                            placeholder={TEXT.CONTENT_SOURCE}
                            defaultValue={source}
                            onChange={sourceOnChange}
                            key={Math.random()}
                        />}
                        {selectedType === SESSION_TYPE.VIDEO && <EditSessionFileRow
                            label={TEXT.SOURCE}
                            className={cx(styles.editRow)}
                        />}
                        <EditSessionActionRow
                            className={cx(styles.editRow)}
                        />
                        <EditSessionSelectRow
                            label={TEXT.TRACK}
                            className={cx(styles.editRow)}
                            options={TRACK_OPTIONS}
                            isMulti={false}
                            defaultValue={{ label: track, value: track }}
                            onChange={useDebounce(({ value }) => editSessionInfo({ track: value }), 1000, [])}
                        />
                    </div>
                </div>
                {isSmall && 
                    <div className={cx(styles.editBoardControl)} onClick={() => setShowEditBoard(!showEditBoard)}>
                        <img src={RightArrowIcon} className={cx(styles.rightArrow, {[styles.show]: showEditBoard})}/>
                    </div>
                }
            </div>
            <div
                className={cx(styles.recordBoard)}
            >
                <div className={cx(styles.operations)}>
                    <div 
                        className={cx(commonStyles.defaultButton, commonStyles.defaultFontFamily, styles.operation)}
                        onClick={() => exportToCSV(tab === 'Messages' ? messages : pixels)}
                    >
                        {TEXT.EXPORT}
                    </div>
                    <div className={cx(styles.operation)}>
                        <Tabs 
                            tabs={['Messages', 'Pixels', 'Prompts']}
                            select={'Messages'}
                            customContainerClass={cx(styles.tabs, {[styles.mobile]: windowType === WINDOW_TYPE.MOBILE})}
                            customTabClass={cx(styles.tab, {[styles.mobile]: windowType === WINDOW_TYPE.MOBILE})}
                            onChange={(selected) => setTab(selected)}
                        />
                    </div>
                </div>
                <div className={cx(commonStyles.defaultFloatingDiv, styles.record, {[styles.mobile]: windowType === WINDOW_TYPE.MOBILE})}>
                    {tab === 'Messages' && messages?.map(message => <MessageRecord messageRecord={message} editMessage={editMessage} deleteMessage={deleteMessage} key={message?.message_id}/>)}
                    {tab === 'Pixels' && pixels?.map(pixel => <Pixel pixel={pixel} deletePixel={deletePixel} key={pixel?.pixel_id}/>)}
                    {tab === 'Prompts' && <>
                        {prompts?.map(prompt => <Prompt prompt={prompt} deletePrompt={deletePrompt} editPrompt={editPrompt} key={prompt?.prompt_id}/>)}
                        <AddPrompt addPrompt={addPrompt}/>
                    </>}
                </div>
            </div>
        </div>
    </div>;
}