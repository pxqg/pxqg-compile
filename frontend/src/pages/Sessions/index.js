import 'react-toastify/dist/ReactToastify.css';
import { TopBar } from '../../lib/components/TopBar';
import { useParticipantSessions } from '../../lib/hooks';
import classNames from 'classnames/bind';
import styles from './index.module.css';
import { Session } from '../../lib/components/Session';
import { useNavigate } from 'react-router-dom';
const cx = classNames.bind(styles);

// this page displays all sessions available to a participant
export const Sessions = () => {
    const navigate = useNavigate();
    const { sessions } = useParticipantSessions();

    return <>
        <TopBar/>
        <div className={cx(styles.wrapper)}>
            {sessions.map(session => <Session 
                type={session.type}
                title={session.title}
                sessionId={session.session_id}
                disableDelete
                onSelect={sessionId => navigate(`/liveSession/:${sessionId}`)}
            />)}
        </div>
    </>
}