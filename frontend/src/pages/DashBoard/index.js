import { TopBar } from '../../lib/components/TopBar';
import { WINDOW_TYPE } from '../../lib/constants';
import { useGroups, useSessions, useWindowSize, useSocketIO } from '../../lib/hooks';
import RightArrowIcon from '../../assets/icons/rightArrow.svg';
import { VerticalDivider } from '../../lib/components/VerticalDivider';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import commonStyles from '../../index.module.css';
import { useState } from 'react';
import { AddSession } from '../../lib/components/AddSession';
import { Session } from '../../lib/components/Session';
import { useNavigate } from 'react-router-dom';
import { Group } from '../../lib/components/Group';
const cx = classNames.bind({ ...commonStyles, ...styles });

export const DashBoard = () => {
    const navigate = useNavigate();
    const { width, type } = useWindowSize();
    const isMobile = type === WINDOW_TYPE.MOBILE;
    const leftBarControlDisplay = isMobile || width < 500;
    const [showLeftBar, setShowLeftBar] = useState(false);
    const { groups, selectedGroupId, onClickGroup, onEditGroup, onDeleteGroup, onCreateGroup } = useGroups();
    const { sessions, addSession, deleteSession } = useSessions({ selectedGroupId });
    const socket = useSocketIO();

    return <div className={cx(styles.container)} data-testid='DashBoard-wrapper'>
        <TopBar />
        <div className={cx(styles.main)} data-testid='DashBoard-main'>
            <div
                className={cx(styles.leftBar, {
                    [styles.hide]: leftBarControlDisplay && !showLeftBar,
                    [styles.mobile]: isMobile
                })}
                data-testid='DashBoard-left-bar'
            >
                <div
                    className={cx(styles.createGroup, styles.group, commonStyles.defaultFontFamily)}
                    onClick={onCreateGroup}
                    data-testid='DashBoard-create-group'
                >
                    {width < 900 ? '+ Create' : '+ Create Group'}
                </div>
                {groups?.map(({ group_id, title }) => <Group 
                    key={group_id}
                    groupId={group_id}
                    title={title}
                    className={cx(styles.group)}
                    selected={selectedGroupId === group_id}
                    onClick={() => onClickGroup({ group_id })}
                    onEdit={val => onEditGroup({ group_id, title: val })}
                    onDelete={() => onDeleteGroup({ group_id })}
                />)}
                {!leftBarControlDisplay && <VerticalDivider className={cx(styles.verticalDivider)} />}
            </div>
            {leftBarControlDisplay && 
                <div 
                    className={cx(styles.leftBarControl)} 
                    onClick={() => setShowLeftBar(!showLeftBar)} 
                    data-testid='DashBoard-leftBar-controller'
                >
                    <img src={RightArrowIcon} className={cx(styles.rightArrow)} data-testid='DashBoard-leftBar-controller-arrow'/>
                </div>
            }
            <div 
                className={cx(commonStyles.defaultFontFamily, styles.sessions, { [styles.small]: width < 800 })}
                data-testid='DashBoard-sessions'
            >
                {!groups?.length 
                ? 'Create a group first'
                : <>
                    {sessions?.map(session => <Session 
                        key={session.session_id}
                        type={session.type}
                        title={session.title}
                        sessionId={session.session_id}
                        onDelete={sessionId => deleteSession({ sessionId })}
                        onSelect={sessionId => navigate(`/editSession/:${sessionId}`)}
                    />)}
                    <AddSession onClick={addSession}/>
                    {sessions?.length > 0 && (
                        <div
                            className={cx(styles.startAllButton)}
                            onClick={() => {
                                sessions.forEach(session => {
                                    socket.emit("requestStartSession", { sessionId: session.session_id });
                                });
                            }}
                        >
                            Start All Sessions
                        </div>
                    )}
                </>}
            </div>
        </div>
    </div>
}