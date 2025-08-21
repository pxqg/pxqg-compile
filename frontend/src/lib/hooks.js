import { useContext, useEffect, useRef, useState } from "react";
import {io} from 'socket.io-client'
import { useNavigate, useParams } from "react-router-dom";
import { RESPONSE_STATUS, USER_TYPE, WINDOW_TYPE } from "./constants";
import jwt_decode from 'jwt-decode';
import * as Cookies from 'es-cookie';
import { AuthenticationContext } from "./contexts";
import { getTwoHoursLater, groupIdInGroups } from "./util";
import { toast } from "react-toastify";
import { Peer } from "peerjs";
import { v4 as uuidv4 } from 'uuid';

/**
 * Get current window size to implement responsive design
 * @returns information about window size
 */
export const useWindowSize = () => {
    const [windowSize, setWindowSize] = useState({
        width: window?.innerWidth ?? 1200,
        height: window?.innerHeight ?? 800,
    });

    const onWindowResize = () => {
        setWindowSize({
            width: window.innerWidth,
            height: window.innerHeight,
        });
    }

    useEffect(() => {
        window.addEventListener('resize', onWindowResize);
        onWindowResize();
        return () => window.removeEventListener('resize', onWindowResize);
    }, []);

    const isMobile = Math.min(window.screen.width, window.screen.height) < 768;
    if(isMobile) {
        return {
            width: window.screen.width,
            height: window.screen.height,
            type: WINDOW_TYPE.MOBILE
        }
    }
    
    return { 
        ...windowSize,
        type:WINDOW_TYPE.WEB
    };
}

/**
 * Custom event for clicking outside of elements
 * @param {Array} refs array of refs of elements to be excluded from the event
 * @param {Function} handler event handler
 */
export const useOnClickOutside = (refs, handler) => {
    useEffect(() => {
        const listener = (event) => {
            let outside = true;
            for(const ref of refs) {
                if (ref?.current?.contains(event.target)) {
                    outside = false;
                    return;
                }
            }
            if(outside) handler(event);
        };
        document.addEventListener("click", listener);
        return () => document.removeEventListener("click", listener);
    }, [refs, handler]);
}

/**
 * Get a fetch function that safely aborts when dependencies change
 * @param {Array} dependencies dependencies whose changes cause the fetch request to abort
 * @param {String} host hostname and port of the fetch request
 * @returns the updated fetch requests
 */
export const useFetch = ({ dependencies, host }) => {
    const { cookies } = useCookie();
    const controller = useRef(new AbortController());

    const myFetch = ({ route, options }) => {
        return fetch(host + route, {
            headers: {
                'Content-Type': 'application/json',
                ...(cookies?.accessToken && { 'Authorization': 'Bearer ' + cookies?.accessToken }),
            },
            signal: controller.current.signal,
            ...options
        }).then(response => response.json());
    }

    const get = ({ route, params = {}, options }) => {
        return fetch(host + route + '?' + Object.entries(params).map(([key, val]) => key + '=' + val).join('&'), {
            method: 'GET',
            signal: controller.current.signal,
            headers: {
                'Content-Type': 'application/json',
                ...(cookies?.accessToken && { 'Authorization': 'Bearer ' + cookies?.accessToken }),
            },
            ...options
        }).then(response => response.json());
    }

    const post = ({ route, params = {}, options }) => {
        return fetch(host + route, {
            method: 'POST',
            signal: controller.current.signal,
            headers: {
                'Content-Type': 'application/json',
                ...(cookies?.accessToken && { 'Authorization': 'Bearer ' + cookies?.accessToken }),
            },
            body: JSON.stringify(params),
            ...options,
        }).then(response => response.json());
    }

    const postFile = ({ route, file }) => {
        return fetch(host + route, {
            method: 'POST',
            signal: controller.current.signal,
            headers: {
                ...(cookies?.accessToken && { 'Authorization': 'Bearer ' + cookies?.accessToken }),
            },
            body: file,
        }).then(response => response.json());
    }

    useEffect(() => {
        return () => dependencies.length && controller.current.abort();
    }, dependencies);

    return { myFetch, get, post, postFile };
}

/**
 * Cookies management
 * @returns all cookies, a function that sets a cookie, a function that removes a cookie, and a function that removes all cookies
 */
export const useCookie = () => {
    const [cookies, setCookies] = useState(Cookies.getAll());

    const setCookie = (inputs) => {
        inputs.forEach(({ key, value, attributes }) => Cookies.set(key, value, attributes));
        setCookies(Cookies.getAll());
    }

    const removeCookie = ({ key, attributes }) => {
        Cookies.remove(key, attributes);
        setCookies(Cookies.getAll());
    }

    return { cookies, setCookie, removeCookie };
}

/**
 * Use authentication-related functions
 * @param {Boolean} checkCookie indicate if access token and refresh token should be checked
 * @returns authentication-related functions
 */
export const useAuth = ({ checkCookie, navigateIfNoCookie = true }) => {
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthenticationContext);
    const { cookies, setCookie, removeCookie } = useCookie();
    const { post, get } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });

    const resetAuth = () => {
        setAuth({});
        navigate('/');
    }

    useEffect(() => {
        if(!checkCookie) return;
        const { accessToken, refreshToken } = cookies;
        if(!accessToken && !refreshToken) resetAuth();
        else if(!accessToken) {
            post({ route: '/getAccessTokenFromRefreshToken', params: { refreshToken } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) {
                        const { accessToken } = res;
                        setCookie([{ key: 'accessToken', value: accessToken, attributes: { expires: getTwoHoursLater() }}]);
                    }
                    else removeCookie({ key: 'refreshToken' });
                })
                .catch(() => removeCookie({ key: 'refreshToken' }));
        }
        else if(!refreshToken) removeCookie({ key: 'accessToken' });
        else {
            get({ route: '/getUserFromToken', params: { accessToken } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) {
                        const { user } = res;
                        setAuth(user);
                        if(navigateIfNoCookie) {
                            if(user.type === USER_TYPE.RESEARCHER) navigate('/dashboard');
                            else navigate('/sessions');
                        }
                    }
                    else removeCookie({ key: 'refreshToken' });
                })
                .catch(() => removeCookie({ key: 'refreshToken' }));
        }
    }, [cookies]);

    return { auth, setAuth, setCookie, removeCookie };
}

/**
 * Get a debounced version of a function
 * @param {Function} callback the original function
 * @param {Number} limit time delay of the callback
 * @param {Array} dependencies dependencies of the debounced function
 * @returns the debounced version of the function
 */
export const useDebounce = (callback, delay, dependencies = null) => {
    const timerRef = useRef(null);

    useEffect(() => {
        return () => timerRef.current && clearTimeout(timerRef.current);
    }, dependencies);

    return (...args) => {
        if(timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => {
            callback.apply(null, args);
            timerRef.current = null;
        }, delay);
    }
}

/**
 * Use group-related operations for the dashboard page
 * @returns group-related states and handlers
 */
export const useGroups = () => {
    const { auth: { email } } = useAuth({ checkCookie: false });
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [groups, setGroups] = useState([]);
    const [selectedGroupId, setSelectedGroupId] = useState('');

    const getGroups = () => {
        if(email) {
            get({ route: '/getGroups', params: { email }})
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) setGroups(res.groups);
                    else toast('Internal error');
                })
                .catch(() => toast('Internal error'));
        }
    }

    const onClickGroup = ({ group_id }) => {
        setSelectedGroupId(group_id);
    }

    const onEditGroup = ({ group_id, title }) => {
        post({ route: '/editGroup', params: { title, groupId: group_id }})
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getGroups();
                else toast('Internal error');
            })
            .catch(() => toast('Internal error'));
    }

    const onDeleteGroup = ({ group_id }) => {
        post({ route: '/deleteGroup', params: { groupId: group_id }})
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getGroups();
                else toast('Internal error');
            })
            .catch(() => toast('Internal error'));
    }

    const onCreateGroup = () => {
        post({ route: '/createGroup', params: { email } })
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getGroups();
                else toast('Internal error');
            })
            .catch(() => toast('Internal error'));
    }

    useEffect(() => {
        getGroups();
    }, [email]);

    useEffect(() => {
        if(!groups.length) setSelectedGroupId('');
        else if(!groupIdInGroups({ selectedGroupId, groups })) setSelectedGroupId(groups[0].group_id);
    }, [groups]);

    return { groups, selectedGroupId, onClickGroup, onEditGroup, onDeleteGroup, onCreateGroup };
}

/**
 * Use session-related operations for the dashboard page
 * @returns session-related states and handlers
 */
export const useSessions = ({ selectedGroupId }) => {
    const [sessions, setSessions] = useState([]);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const { auth: { email } } = useAuth({ checkCookie: false });

    const getSessions = () => {
        if(!selectedGroupId) {
            setSessions([]);
            return;
        }
        get({ route: '/getSessions', params: { groupId: selectedGroupId }})
            .then(response => {
                const { status, res } = response;
                if(status === RESPONSE_STATUS.SUCCESS) setSessions(res.sessions);
                else toast('Internal error');
            })
            .catch(() => toast('Internal error'));
    }

    const addSession = () => {
        if(selectedGroupId) {
            post({ route: '/createSession', params: { groupId: selectedGroupId, email }})
                .then(response => {
                    const { status } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) getSessions();
                    else toast('Internal error');
                })
                .catch(() => toast('Internal error'));
        }
    }

    const deleteSession = ({ sessionId }) => {
        post({ route: '/deleteSession', params: { sessionId }})
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getSessions();
                else toast('Internal error');
            })
            .catch(() => toast('Internal error'));
    }

    useEffect(() => {
        getSessions();
    }, [selectedGroupId]);


    return { sessions, addSession, deleteSession };
}

/**
 * Use details related to a specific session
 * @returns session info and related handlers
 */
export const useSession = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [title, setTitle] = useState('');
    const [scope, setScope] = useState([]);
    const [type, setType] = useState('');
    const [track, setTrack] = useState('');
    const [source, setSource] = useState('');
    const [participants, setParticipants] = useState([]);
    const [selectedType, setSelectedType] = useState('');

    const getSessionInfo = () => {
        if(sessionId) {
            get({ route: '/getSessionInfo', params: { sessionId } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) {
                        const { sessionInfo } = res;
                        sessionInfo?.title && setTitle(sessionInfo.title);
                        sessionInfo?.scope && setScope(JSON.parse(sessionInfo.scope));
                        sessionInfo?.type && setType(sessionInfo.type);
                        sessionInfo?.type && setSelectedType(sessionInfo.type);
                        sessionInfo?.track && setTrack(sessionInfo.track);
                        sessionInfo?.source && setSource(sessionInfo.source);
                    }
                    else toast('Error getting session info');
                })
                .catch(() => toast('Error getting session info'));
        }       
    }

    const editSessionInfo = (params) => {
        post({ route: '/editSessionInfo', params: { sessionId, ...params } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) {
                    getSessionInfo();
                    toast('Error updating session info');
                }
            })
            .catch(() => {
                getSessionInfo();
                toast('Error updating session info');
            })
    }

    useEffect(() => {
        getSessionInfo();
    }, [sessionId]);

    useEffect(() => {
        get({ route: '/getAllParticipants' })
            .then(response => {
                const { status, res } = response;
                if(status === RESPONSE_STATUS.SUCCESS) setParticipants(res?.participants || []);
                else toast('Error getting participants');
            })
            .catch(() => toast('Error getting participants'));
    }, []);

    return { 
        getSessionInfo, 
        editSessionInfo,
        title, scope, type, track, source, participants, selectedType, setSelectedType, setSource };
}

/**
 * Use action-related states and handlers
 * @returns action-related states and handlers
 */
export const useActions = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [actions, setActions] = useState([]);

    const getActions = () => {
        sessionId && get({ route: '/getActions', params: { sessionId }})
            .then(response => {
                const { status, res } = response;
                if(status === RESPONSE_STATUS.SUCCESS) setActions(res?.actions || []);
                else toast('Error getting actions');
            })
            .catch(() => toast('Error getting actions'));
    }

    const addAction = () => {
        post({ route: '/addAction', params: { sessionId }})
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getActions();
                else toast('Error adding action');
            })
            .catch(() => toast('Error adding action'));
    }

    const editAction = (params) => {
        post({ route: '/editAction', params })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) {
                    getActions();
                    toast('Error editting action');
                }
            })
            .catch(() => {
                getActions();
                toast('Error editting action');
            });
    }

    const deleteAction = (params) => {
        post({ route: '/deleteAction', params })
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.SUCCESS) getActions();
                else toast('Error deleting action');
            })
            .catch(() => toast('Error deleting action'));
    }

    useEffect(() => {
        getActions();
    }, [sessionId]);

    return { getActions, addAction, editAction, deleteAction, actions }
}

/**
 * Use a screen blocker that blockes click events
 * @param {Function} callback handler of click events on the blocker 
 * @returns states related to the blocker
 */
export const useScreenBlocker = ({ callback = () => undefined }) => {
    const blockerRef = useRef();
    const [showBlocker, setShowBlocker] = useState(false);

    useEffect(() => {
        if(!document.getElementById('blocker')) {
            blockerRef.current = document.createElement('div');
            blockerRef.current.addEventListener('click', () => {
                setShowBlocker(false);
                callback();
            });
            document.getElementById('root').append(blockerRef.current);
        }
        else blockerRef.current = document.getElementById('blocker');
    }, []);

    useEffect(() => {
        if(showBlocker) blockerRef.current.setAttribute('style', 'position: fixed; top: 0; zIndex: 100; width: 100%; height: 100%'); 
        else blockerRef.current.setAttribute('style', 'display: none');
    }, [showBlocker]);

    return { showBlocker, setShowBlocker };
}

/**
 * Use message related states and handlers
 * @reutrns message-related states and handlers
 */
export const useMessages = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [messages, setMessages] = useState([]);

    const getMessages = () => {
        if(sessionId) {
            get({ route: '/getMessages', params: { sessionId } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) setMessages(res?.messages || []);
                    else toast('Error fetching messages');
                })
                .catch(() => toast('Error fetching messages'));
        }
    }

    const editMessage = ({ messageId, message }) => {
        post({ route: '/editMessage', params: { messageId, message } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) {
                    toast('Error editting message');
                    getMessages();
                }
            })
            .catch(() => {
                toast('Error editting message');
                getMessages();
            });
    }

    const addMessage = ({ name, message }) => {
        post({ route: '/addMessage', params: { name, message, sessionId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error adding message');
                getMessages();
            })
            .catch(() => {
                toast('Error adding message');
                getMessages();
            });
    }

    const deleteMessage = ({ messageId }) => {
        post({ route: '/deleteMessage', params: { messageId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error deleting message');
                getMessages();
            })
            .catch(() => {
                toast('Error deleting message');
                getMessages();
            });
    }

    useEffect(() => {
        getMessages();
    }, [sessionId]);

    return { messages, editMessage, addMessage, deleteMessage };
}

/**
 * Use pixel related states and handlers
 * @reutrns pixel-related states and handlers
 */
export const usePixels = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [pixels, setPixels] = useState([]);

    const getPixels = () => {
        if(sessionId) {
            get({ route: '/getPixels', params: { sessionId } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) setPixels(res?.pixels || []);
                    else toast('Error fetching pixels');
                })
                .catch(() => toast('Error fetching pixels'));
        }
    }

    const addPixel = ({ color, name, x, y }) => {
        post({ route: '/addPixel', params: { color, name, x, y, sessionId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error adding pixel');
                getPixels();
            })
            .catch(() => {
                toast('Error adding pixel');
                getPixels();
            });
    }

    const deletePixel = ({ pixelId }) => {
        post({ route: '/deletePixel', params: { pixelId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error deleting pixel');
                getPixels();
            })
            .catch(() => {
                toast('Error deleting pixel');
                getPixels();
            });
    }

    useEffect(() => {
        getPixels();
    }, [sessionId]);

    return { pixels, addPixel, deletePixel };
}

/**
 * Use states and handlers related to session video
 * @returns states and handlers related to session video
 */
export const useSessionVideo = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');

    const getVideoInfo = () => {
        if(sessionId) {
            get({ route: '/getVideoInfo', params: { sessionId } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) {
                        setName(res.name);
                        setUrl(res.url);
                    }
                    else toast('Error getting video info');
                })
                .catch(() => toast('Error getting video info'));
        }
    }

    const onUpload = async (e) => {
        const file = e.target.files[0];
        if (!file || !sessionId) return;

        const fileName = file.name;
        const contentType = file.type;
        const PART_SIZE = 10 * 1024 * 1024; // 10MB
        const totalParts = Math.ceil(file.size / PART_SIZE);
        console.log(`[Upload] File selected: ${fileName}, size=${file.size}, type=${contentType}`);
        console.log(`[Upload] Total parts to upload: ${totalParts}`);

        try {
            // initiate multipart upload
            const { res: initData, status: initStatus } = await post({ route: '/uploadVideo/initiate', params: { sessionId, fileName, contentType }});
            if (initStatus !== RESPONSE_STATUS.SUCCESS) {
                throw new Error('Initiate failed')
            }
            console.log(`[Upload] Multipart upload initiated successfully`);
            console.log(`[Upload] UploadId: ${initData.uploadId}, Key: ${initData.key}`);

            const { uploadId, key } = initData;

            // upload each part
            const uploadPromises = [];
            for (let partNumber = 1; partNumber <= totalParts; partNumber++) {
                const start = (partNumber - 1) * PART_SIZE;
                const end = Math.min(partNumber * PART_SIZE, file.size);
                const partData = file.slice(start, end);

                // get presigned URL for the data part
                const { res: urlData, status: presignStatus } = await post({
                    route: '/uploadVideo/presign',
                    params: { key, uploadId, partNumber },
                });
                
                if (presignStatus !== RESPONSE_STATUS.SUCCESS) {
                    throw new Error("Presign failed");  
                } 

                console.log(`[Upload] Presigned URL retrieved for part ${partNumber}`);
                const { url } = urlData

                // upload part to S3
                const partUpload = fetch(url, {
                    method: 'PUT',
                    body: partData,
                }).then(async (resp) => {
                    if (!resp.ok) throw new Error(`Upload failed for part ${partNumber}`);
                    const ETag = resp.headers.get('ETag').replace(/"/g, '');
                    return { ETag, PartNumber: partNumber };
                });

                uploadPromises.push(partUpload);
            }

            const parts = await Promise.all(uploadPromises);

            // complete multipart upload 
            const { status: completeStatus } = await post({
                route: '/uploadVideo/complete',
                params: { uploadId, key, parts, sessionId },
            });
            if (completeStatus !== RESPONSE_STATUS.SUCCESS) {
                throw new Error("Complete failed");
            }

            console.log(`[Upload] Multipart upload completed successfully`);
            getVideoInfo();
            toast("Video uploaded successfully");
        } catch (err) {
            console.error(err);
            toast("Error uploading video"); 
        }
    }

    const deleteVideo = () => {
        post({ route: '/deleteVideo', params: { sessionId } })
            .then(response => {
                const { status } = response;
                if(status === RESPONSE_STATUS.ERROR) toast('Error deleting video');
            })  
            .catch(() => toast('Error deleting video'));
    }

    useEffect(() => {
        getVideoInfo();
    }, [sessionId]);

    return { onUpload, deleteVideo, name, url };
}

/**
✅ Frontend Updates

Replace your onUpload() handler with multipart upload logic:

Send file info to /uploadVideo/initiate

Slice file into chunks (≥5MB)

Request presigned URLs for each chunk from /uploadVideo/presign

Upload via fetch(PUT) using each URL

Collect ETags and complete with /uploadVideo/complete
 */

/**
 * Use code segment for live messages
 * @returns live messages and handlers that update live messages
 */
export const useLiveMessages = (socket) => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { auth: { name } } = useAuth({ checkCookie: false });
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        socket?.on('message', response => {
            if(response === RESPONSE_STATUS.ERROR) toast('Error fetching chat messages');
            else setMessages(response);
        });
        socket?.emit('initMessage', { sessionId });
    }, []);

    const sendMessage = ({ message }) => {
        name && sessionId && socket?.emit('message', { message, sessionId, name });
    }

    return { messages, sendMessage };
}

/**
 * Use click toggles to allow participant clicks
 * @return allowClicks, participantClicksAllowed, toggleParticipantClicks, isResearcher
 * methods for toggling participant clicks on live sessions
 */
export const useClickToggle = (socket) => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { auth: { type } } = useAuth({ checkCookie: true, navigateIfNoCookie: false });
    const isResearcher = type === USER_TYPE.RESEARCHER;
    const [allowClicks, setAllowClicks] = useState(false);
    const [participantClicksAllowed, setParticipantClicksAllowed] = useState(false)

    useEffect(() => {
        socket?.on('participantClicksToggled', (isAllowed) => {
            setParticipantClicksAllowed(isAllowed);
        });
    }, []);

    const toggleParticipantClicks = () => {
        if (isResearcher) {
            const newAllowClicks = !allowClicks;
            setAllowClicks(newAllowClicks);
            socket?.emit('toggleParticipantClicks', { sessionId, allowClicks: newAllowClicks });
        }
    }
    return { allowClicks, participantClicksAllowed, toggleParticipantClicks, isResearcher };
}

export const useSocketIO = () => {
    return useRef(io(process.env.REACT_APP_SOCKET_SERVER, { transports: ["websocket"], upgrade: false, path: "/socket.io/" })).current;
}

/**
 * Enable/disable reaction buttons 
 */
export const useButtonsToggle = (socket) => {
  const [reactionsAllowed, setReactionsAllowed] = useState(false);

    useEffect(() => {
    const handleShow = () => setReactionsAllowed(true);
    const handleHide = () => setReactionsAllowed(false);

    socket?.on('allowButtonClicks', handleShow);
    socket?.on('disableButtonClicks', handleHide);
    }, []);

  return reactionsAllowed;
};

/**
 * Use live video
 * @returns current status of the video and a function to update video status
 */
export const useLiveVideo = ({ socket, videoRef }) => {
    const { auth: { type } } = useAuth({ checkCookie: true, navigateIfNoCookie: false });
    const isResearcher = type === USER_TYPE.RESEARCHER;
    const sessionId = useParams()?.sessionId?.substring(1);

    const updateVideoStatus = ({ paused, currentTime }) => socket?.emit('videoStatus', { paused, currentTime, sessionId });

    const onPlay = e => isResearcher && updateVideoStatus({ paused: e.target.paused, currentTime: e.target.currentTime });
    
    useEffect(() => {
        socket?.on('videoStatus', ({ paused, currentTime }) => {
            if(!isResearcher) {
                videoRef.current.currentTime = currentTime;
                if(paused) videoRef.current.pause();
                else videoRef.current.play();
            }
        });
        isResearcher && socket?.on('syncVideoStatus', () => updateVideoStatus({ paused: videoRef.current.paused, currentTime: videoRef.current.currentTime }));
        !isResearcher && socket?.emit('syncVideoStatus', { sessionId });
    }, []);

    return { onPlay, updateVideoStatus, isResearcher };
}

/**
 * Use partcipant sessions
 * @returns sessions accessible to a participant
 */
export const useParticipantSessions = () => {
    const { auth: { email } } = useAuth({ checkCookie: false });
    const [sessions, setSessions] = useState([]);
    const { get } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });

    useEffect(() => {
        email && get({ route: '/getParticipantSessions', params: { email } })
            .then(response => {
                const { status, res } = response;
                if(status === RESPONSE_STATUS.SUCCESS) setSessions(res?.sessions || []);
                else toast('Error getting sessions');
            })
            .catch(() => toast('Error getting sessions'));
    }, [email]);

    return { sessions };
}

/**
 * Use live youtube
 * @returns current status of the youtube video and a function to update youtube video status
 */
export const useLiveYoutube = ({ socket, videoRef }) => {
    const { auth: { type } } = useAuth({ checkCookie: true, navigateIfNoCookie: false });
    const isResearcher = type === USER_TYPE.RESEARCHER;
    const sessionId = useParams()?.sessionId?.substring(1);

    const updateVideoStatus = ({ paused, currentTime }) => socket?.emit('videoStatus', { paused, currentTime, sessionId });
    
    useEffect(() => {
        socket?.on('videoStatus', ({ paused, currentTime }) => {
            if(!isResearcher) {
                videoRef.current?.seekTo(currentTime);
                if(paused) videoRef.current?.pauseVideo();
                else videoRef.current?.playVideo();
            }
        });
    }, []);

    return { updateVideoStatus, isResearcher };
}


let peer = null;
/**
 * Use live video chat
 * @returns 
 */
export const useLiveVideoChat = ({ socket, videoRef, streamRef }) => {
    const { auth: { type } } = useAuth({ checkCookie: true, navigateIfNoCookie: false });
    const sessionId = useParams()?.sessionId?.substring(1);
    const peerRef = useRef();
    const navigate = useNavigate();
    let userId = uuidv4();
    
    useEffect(() => {
        peerRef.current = new Peer(userId, {
            // secure: true,
            host: process.env.REACT_APP_PEERJS_SERVER,
            port: 9001,
            path: '/stream',
            config: {
                'iceServers': [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'turn:0.peerjs.com:3478', username: 'peerjs', credential: 'peerjsp' },
                ]
            }
        });
    }, []);

    useEffect(() => {
        if(type === USER_TYPE.RESEARCHER) {
            // for researchers, webcam is turned on
            navigator.mediaDevices.getUserMedia({ video: true, audio: true })
                .then(stream => {
                    socket.emit('sync', { sessionId });
                    streamRef.current = stream;
                    videoRef.current.srcObject = stream;
                    videoRef.current.onloadedmetadata = () => videoRef.current.play();
                })
                .catch(() => toast('Failed to get local stream'));
            // when a participant joins the session, peerjs makes the connection
            socket.on('joinVideoChat', userId => peerRef.current.call(userId, streamRef.current));
            socket.emit('syncVideoChat', sessionId);
        }
        else if(type === USER_TYPE.PARTICIPANT) {
            // emit 'participant-join-video-chat' to join the video chat streaming
            socket.emit('joinVideoChat', ({ userId, sessionId }));
            socket.on('syncVideoChat', () => navigate(0));
            // establish peerjs connection
            peerRef.current.on('call', call => {
                call.answer();
                call.on("stream", (remoteStream) => {
                    videoRef.current.srcObject = remoteStream;
                    videoRef.current.onloadedmetadata = () => videoRef.current.play();
                });
            });
        }
    }, [type, sessionId]);

    useEffect(() => {
        return () => {
            streamRef?.current?.getTracks()?.forEach(track => track.stop());
            peerRef.current = null;
        }
    }, []);

    return { isResearcher: type === USER_TYPE.RESEARCHER }
}

/**
 * Use prompt related states and handlers
 * @reutrns prompt-related states and handlers
 */
export const usePrompts = () => {
    const sessionId = useParams()?.sessionId?.substring(1);
    const { get, post } = useFetch({ dependencies: [], host: process.env.REACT_APP_HOST_URL });
    const [prompts, setPrompts] = useState([]);

    const getPrompts = () => {
        if(sessionId) {
            get({ route: '/getPrompts', params: { sessionId } })
                .then(response => {
                    const { status, res } = response;
                    if(status === RESPONSE_STATUS.SUCCESS) setPrompts(res?.prompts || []);
                    else toast('Error fetching prompts');
                })
                .catch(() => toast('Error fetching prompts'));
        }
    }

    const addPrompt = () => {
        post({ route: '/addPrompt', params: { sessionId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error adding prompt');
                getPrompts();
            })
            .catch(() => {
                toast('Error adding prompt');
                getPrompts();
            });
    }

    const deletePrompt = ({ promptId }) => {
        post({ route: '/deletePrompt', params: { promptId } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error deleting prompt');
                getPrompts();
            })
            .catch(() => {
                toast('Error deleting prompt');
                getPrompts();
            });
    }

    const editPrompt = ({ promptId, ...params }) => {
        post({ route: '/editPrompt', params: { promptId, ...params } })
            .then(response => {
                const { status } = response;
                if(status !== RESPONSE_STATUS.SUCCESS) toast('Error editing prompt');
                getPrompts();
            })
            .catch(() => {
                toast('Error editing prompt');
                getPrompts();
            });
    }

    useEffect(() => {
        getPrompts();
    }, [sessionId]);

    return { prompts, addPrompt, deletePrompt, editPrompt };
}