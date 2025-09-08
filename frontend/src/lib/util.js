import Stream from '../assets/icons/stream.svg';
import Chat from '../assets/icons/chat.svg';
import Video from '../assets/icons/video.svg';
import { RESEARCHER, SESSION_TYPE } from './constants';
import { ICONS } from '../assets/icons';

/**
 * Append params to url for GET requests
 * @param {String} url the base url
 * @param {Object} params all params
 * @returns url with params
 */
export const appendParams = (url, params) => {
    let res = url + '?';
    const keys = Object.keys(params);
    for(const key of keys) {
        if(params.hasOwnProperty(key)) {
            res += key + '=' + params[key] + '&';
        }
    }
    return res.substring(0, res.length - 1);
}

/**
 * Validate all inputs when the user signs up
 * @param {Object} params all inputs when the user signs up
 * @returns results of the validation
 */
export const validateSignUp = (params) => {
    const {
        firstName,
        lastName,
        email,
        username,
        password,
        securityQuestion,
        securityAnswer,
        matchPassword
    } = params;
    const firstNameError = firstName.length === 0;
    const lastNameError = lastName.length === 0;
    const emailError = email.length === 0;
    const usernameError = username.length === 0;
    const passwordError = password.length < 8;
    const matchPasswordError = !passwordError && matchPassword !== password;
    const securityQuestionError = securityQuestion.length === 0;
    const securityAnswerError = securityAnswer.length === 0;
    return {
        firstNameError,
        lastNameError,
        emailError,
        usernameError,
        passwordError,
        matchPasswordError,
        securityQuestionError,
        securityAnswerError,
        valid: !firstNameError && !lastNameError && !emailError && !usernameError && !passwordError && !securityQuestionError && !securityAnswerError && !matchPasswordError
    }
}

/**
 * Filters out the repeated password
 * @param {Object} all inputs 
 * @returns filtered inputs
 */
export const filterSignUpInputs = ({
    userType,
    firstName,
    lastName,
    email,
    username,
    password,
    securityQuestion,
    securityAnswer,
}) => {
    return {
        userType,
        firstName,
        lastName,
        email,
        username,
        password,
        securityQuestion,
        securityAnswer,
    }
}

/**
 * Validate inputs when users log in
 * @param {Object} inputs all inputs when users log in 
 * @returns results of validation
 */
export const validateLogInInputs = ({ email, password }) => {
    const emptyEmailError = email.length === 0;
    const emptyPasswordError = password.length === 0;
    return {
        emptyEmailError,
        emptyPasswordError,
        valid: !emptyEmailError && !emptyPasswordError
    };
}

/**
 * Validate inputs when users recover password
 * @param {Object} inputs all inputs
 * @returns results of validation
 */
export const validateRecoveryInputs = (inputs) => {
    const {
        firstName,
        lastName,
        email,
        password,
        securityQuestion,
        securityAnswer,
    } = inputs;

    const firstNameError = firstName.length === 0;
    const lastNameError = lastName.length === 0;
    const emailError = email.length === 0;
    const passwordError = password.length < 8;
    const securityQuestionError = securityQuestion.length === 0;
    const securityAnswerError = securityAnswer.length === 0; 
    return {
        firstNameError,
        lastNameError,
        emailError,
        passwordError,
        securityQuestionError,
        securityAnswerError,
        valid: !firstNameError && !lastNameError && !emailError && !passwordError && !securityQuestionError && !securityAnswerError
    }
}

/**
 * Validate inputs when users update their information
 * @param {Object} params the inputs
 * @returns results of validation
 */
export const validateUpdateInputs = (params) => {
    const {
        firstName,
        lastName,
        email,
        username,
        password,
        securityQuestion,
        securityAnswer,
    } = params;
    const firstNameError = firstName.length === 0;
    const lastNameError = lastName.length === 0;
    const emailError = email.length === 0;
    const usernameError = username.length === 0;
    const passwordError = password.length < 8;
    const securityQuestionError = securityQuestion.length === 0;
    const securityAnswerError = securityAnswer.length === 0;
    return {
        firstNameError,
        lastNameError,
        emailError,
        usernameError,
        passwordError,
        securityQuestionError,
        securityAnswerError,
        valid: !firstNameError && !lastNameError && !emailError && !usernameError && !passwordError && !securityQuestionError && !securityAnswerError
    }
}

/**
 * Select a few properties from the input
 * @param {Object} data all properties of the input
 * @returns the filtered properties
 */
export const transformUserInfo = (data) => {
    return {
        email: data.email,
        firstName: data.first_name,
        lastName: data.last_name,
        password: data.password,
        securityQuestion: data.security_question,
        securityAnswer: data.security_answer,
        userType: data.type,
        userId: data.user_id,
        username: data.username,
    }
}

/**
 * Parse response data from /getGroups
 * @param {Array} groups response data from /getGroups
 * @returns parsed array
 */
export const transformGroups = (groups) => {
    return groups.map(group => {
        return {
            title: group.title, groupId: group.group_id 
        }
    });
}

/**
 * Check if a certain group id is in the groups
 * @param {Object} params all params
 * @returns true if selectedGroupId is in groups
 */
export const groupIdInGroups = ({ selectedGroupId, groups }) => {
    for(const group of groups) {
        if(group.group_id === selectedGroupId) return true;
    }
    return false;
}

/**
 * Tranform response data of /getSessions into the desired format
 * @param {Array} sessions response data of /getSessions
 * @returns the desired format
 */
export const transformSessions = (sessions) => {
    return sessions.map(session =>{
        return {
            title: session.title, sessionId: session.session_id, type: session.type 
        }
    });
}

/**
 * Get the corresponding icon based on session type
 * @param {String} type icon type
 * @returns icon svg image
 */
export const getSessionIcon = (type) => {
    if(type === SESSION_TYPE.STREAM) return Stream;
    if(type === SESSION_TYPE.CHAT) return Chat;
    if(type === SESSION_TYPE.VIDEO) return Video;
}

/**
 * Parse scope of a session into options of the dropdown
 * @param {Array} scope all participants who are allowed to access the session
 * @param {Object} pMap a map that maps userId to firstname + lastname
 * @returns options of the dropdown
 */
export const getOptionFromScope = (scope, pMap) => {
    return scope.map(s => ({ label: pMap[s], value: s }));
}

/**
 * Check if the 'everyone' option is selected
 * @param {Object} options all selected options
 * @returns true if 'everyone' is selected
 */
export const selectedEveryone = (options) => {
    for(const { value } of options) {
        if(value === 'everyone') return true;
    }
    return false
}

/**
 * Check if the 'everyone' option is not selected
 * @param {Object} options all selected options
 * @returns true if 'everyone' is not selected
 */
export const noEveryoneInScope = (scope) => {
    for(const s of scope) {
        if(s === 'everyone') return false;
    }
    return true;
}

/**
 * Parse the current time in yyyy-mm-dd hh:mm format
 * @returns yyyy-mm-dd hh:mm of the current moment
 */
export const getTime = () => {
    let date = new Date();
    let hour = date.getHours();
    hour = (hour < 10 ? "0" : "") + hour;
    let min  = date.getMinutes();
    min = (min < 10 ? "0" : "") + min;
    let year = date.getFullYear();
    let month = date.getMonth() + 1;
    month = (month < 10 ? "0" : "") + month;
    let day  = date.getDate();
    day = (day < 10 ? "0" : "") + day;
    return year + "-" + month + "-" + day + " " + hour + ":" + min;
}

/**
 * Search for material icons that fulfill the query
 * @param {String} query the search value that users type in
 * @returns an array of material icons satisfying the query
 */
export const searchIcons = (query) => {
    if(!query) return [];
    return ICONS.filter(s => s.toLowerCase().includes(query));
}

/**
 * Get the debounced version of a function
 * @param {Function} handler the function
 * @param {Number} delay the deley time
 * @returns the debounced function
 */
 export const debounce = (handler, delay = 500) => {
    let timer = null;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            handler.apply(this, args);
            timer = null;
        }, delay);
    }
}

/**
 * Transform a floating point number into its percentage form
 * @param {Number} num original number
 * @returns the percentage form
 */
export const getPercentage = (num) => {
    return Math.round(num * 100) + '%';
}

/**
 * rgba to hex
 * @returns hex
 */
export const rgbaToHex = (r,g,b,a) => {
    var outParts = [
      r.toString(16),
      g.toString(16),
      b.toString(16),
      Math.round(a * 255).toString(16).substring(0, 2)
    ];
  
    // Pad single-digit output values
    outParts.forEach(function (part, i) {
      if (part.length === 1) {
        outParts[i] = '0' + part;
      }
    })
  
    return ('#' + outParts.join(''));
}

/**
 * Obtain embed youtube video url from a normal url
 * @param {String} url the normal url
 * @returns the embed url
 */
export const getEmbedYoutube = (url, userType) => {
    const v = url?.split('v=')?.pop();
    return `https://www.youtube.com/embed/${v}` 
        + `?controls=${userType === RESEARCHER ? 1 : 0}` 
        + `?showInfo=0`
        + `??enablejsapi=1`;
}

/**
 * Export data to csv file
 * @param {Array} data input data
 */
export const exportToCSV = (data) => {
    let csvContent = '';
    if(data.length !== 0) {
        const res = [];
        res.push(Object.keys(data[0]));
        data.forEach(x => res.push(Object.values(x)));
        res.forEach(row => {
        const escaped = row.map(v => {
            const s = v == null ? '' : String(v).replace(/"/g, '""');
            // Always wrap in quotes so commas/empties don't break columns
            return `"${s}"`;
        });
        csvContent += escaped.join(',') + '\n';
        });

    }
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8,' });
    const objUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', objUrl);
    link.setAttribute('download', 'File.csv');
    link.click();
    link = null;
}

/**
 * Get a JS Date object that is set to two hours from now. Used for cookies
 * @returns a JS Date object set to two hours from now
 */
export const getTwoHoursLater = () => {
    let twoHoursFromNow = new Date();
    twoHoursFromNow.setHours(twoHoursFromNow.getHours() + 2);
    return twoHoursFromNow;
}

/**
 * Mock APIs
 * @param {Array} mocks all APIs to be mocked
 * @returns the mocked fetch
 */
export const mockFetch = async (mocks) => {
    const mockedFetch = jest.fn(url => {
        const urlObj = new URL(url);
        if(mocks[urlObj.pathname]) return Promise.resolve({
            json: () => Promise.resolve(mocks[urlObj.pathname])
        });
        else console.log('Unhandled pathname: ' + urlObj.pathname);
    });
    await jest.spyOn(global, 'fetch').mockImplementation(mockedFetch);
    return mockedFetch;
}

export const getTimeToYYYYMMDDHHMM = (time) => {
    const date = new Date();
    date.setTime(time);
    return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
}

/**
 * Converts prompts into a map
 * @param {Array} prompts an array of prompts consisting of prompt_id, prompt, and time
 * @returns a map of prompts with time being the key and the prompt object being the value
 */
export const getPromptsMap = (prompts = []) => {
    const promptsMap = new Map();
    for(const { prompt_id, prompt, time, duration } of prompts) {
        const [hh, mm, ss] = time.split(':');
        const timeInSeconds = parseInt(hh) * 3600 + parseInt(mm) * 60 + parseInt(ss);
        promptsMap.set(timeInSeconds, { prompt_id, prompt, time: timeInSeconds, duration: duration || 0 });
    }
    console.log(promptsMap);
    return promptsMap;
}