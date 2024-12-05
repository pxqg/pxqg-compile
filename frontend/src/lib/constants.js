export const MOBILE = 'MOBILE';
export const WEB = 'WEB';
export const INPUT_EMAIL = "Email";
export const USERNAME = 'Username';
export const INPUT_PASSWORD = 'Password';
export const LOG_IN = 'Log in';
export const SIGN_UP = 'Sign up';
export const FORGOT_PASSWORD = 'Forgot password?';
export const RESET_PASSWORD = 'Reset Password';
export const REPEAT_PASSWORD = 'Repeat Password';
export const UPDATE = 'Update';
export const PASSWORD = 'Password';
export const NEW_PASSWORD = 'New Password';
export const PATH_TO_FORGOT_PASSWORD = 'recovery';
export const PATH_TO_SIGN_UP = 'signup';
export const RESEARCHER = 'researcher';
export const PARTICIPANT = 'participant';
export const FIRST_NAME = 'First Name';
export const LAST_NAME = 'Last Name';
export const SECURITY_QUESTION = 'Security Question';
export const SECURITY_ANSWER = 'Security Answer';
export const SECURITY_OPTIONS = ['In which city were you born?', 'What is the name of your first pet?', 'When is your birthday?'];
export const SUBMIT = 'Submit';
export const PASSWORD_LENGTH_ERROR = 'Password must have at least 8 characters.';
export const FIND_PASSWORD_ERROR = 'At least one of the fields is incorrect.';
export const LOG_IN_MISMATCH_ERROR = 'At least one of email and password is incorrect';
export const REPEATED_EMAIL_ERROR = 'Email has been registered';
export const PASSWORD_MATCH_ERROR = 'Must match with password';
export const EMPTY_SECURITY_QUESTION_ERROR = 'Must choose a security question.';
export const EMPTY_SECURITY_ANSWER_ERROR = 'Must provide an answer.';
export const EMPTY_FIRST_NAME_ERROR = 'Must provide your first name.';
export const EMPTY_LAST_NAME_ERROR = 'Must provide your last name.';
export const EMPTY_EMAIL_ERROR = 'Must provide an email.';
export const EMPTY_USERNAME_ERROR = 'Must provide a username';
export const EMPTY_PASSWORD_ERROR = 'Must provide a password';
export const INTERNAL_ERROR = 'Oops! Something wrong with the server. Please try again later.';
export const ENTER_EMAIL = 'Please enter your email';
export const ENTER = 'Enter';

export const SUCCESS = 'success';
export const FAILURE = 'failure';
export const ERROR = 'error';
export const EC_REPEATED_EMAIL = 'EC_REPEATED_EMAIL';
export const EC_LOGIN_MISMATCH = 'EC_LOGIN_MISMATCH';
export const EC_INVALID_USER = 'EC_INVALID_USER';

export const DEFAULT_AUTH = {
    userId: "",
    email: "",
    username: "",
    firstName: "",
    lastName: "",
    userType: "",
    password: "",
    securityQuestion: "",
    securityAnswer: "",
};

export const SESSION_TYPE = {
    STREAM: 'stream',
    CHAT: 'chat',
    VIDEO: 'video',
}

export const RESPONSE_STATUS = {
    SUCCESS: 'SUCCESS',
    FAILURE: 'FAILURE',
    ERROR: 'ERROR',
    NO_USER_EMAIL: 'NO_USER_EMAIL',
}

export const USER_TYPE = {
    RESEARCHER: 'researcher',
    PARTICIPANT: 'participant',
}

export const TEXT = {
    APP_TITLE: 'User Interaction Simulator',
    YOUR_EMAIL: 'Your email',
    YOUR_NAME: 'Your name',
    SIGN_UP: 'Sign up',
    ADD: 'Add New Action',
    EXPORT: 'Export',
    SAVE: 'Save',
    START: 'Start',
    TITLE: 'title:',
    SCOPE: 'scope:',
    TYPE: 'type:',
    SOURCE: 'source:',
    ACTIONS: 'actions:',
    LAST_SESSION: 'Last Session',
    SESSION_TITLE: 'session title',
    CONTENT_SOURCE: 'content source',
    MUST_NOT_BE_EMPTY: 'This field must not be empty',
    CREATE_ACTIONS: 'create customized actions',
    RESPOND_WITH: 'Respond with...',
    SEARCH: 'Search',
    DEFAULT_ACTION: 'Default Action',
    TRACK: 'track: ',
    DELETE_ACCOUNT: 'Delete account',
    LOG_OUT: 'Log out',
    CREATE_SESSION: 'Create Session',
    SELECT: 'select',
    EVERYONE: 'everyone',
    ICON_TYPE: 'icon type',
    NEED_EMAIL: 'Please provide your email.',
    NEED_NAME: 'Please provide your name.',
    USER_TYPE_SELECTION: "Select User Type", 
}

export const WINDOW_TYPE = {
    MOBILE: 'MOBILE',
    WEB: 'WEB',
}

export const SESSION_TYPE_ARRAY = ['video', 'stream', 'chat'];

export const SESSION_TYPE_OPTIONS = [
    { label: 'video', value: 'video' },
    { label: 'stream', value: 'stream' },
    { label: 'chat', value: 'chat' },
];

export const ICON_TYPE = {
    FILLED: 'filled',
    OUTLINED: 'outlined',
    ROUND: 'round',
    SHARP: 'sharp',
    TWO_TONE: 'two-tone',
};

export const TRACK_OPTIONS = [
    { label: 'yes', value: 'yes' },
    { label: 'no', value: 'no' },
];

export const CONTENT_OPTIONS = [
    { label: 'Chat', value: 'Chat' },
    { label: 'Click', value: 'Click' },
]

export const SEPARATOR = '&*';

export const EDIT_SESSION_ROW_SELECT_STYLE = {
    container: (provided) => ({
        ...provided,
        width: '100%',
        height: '100%',
    }),
    control: (provided) => ({
        ...provided,
        borderRadius: '10px',
        minHeight: '0',
        height: '100%',
        border: '1px solid rgba(221, 223, 226, 1)',
    }),
    valueContainer: (provided) => ({
        ...provided,
        minHeight: '0',
        height: '100%',
        padding: '0 12px',
        overflow: 'auto'
    }),
    placeholder: (provided) => ({
        ...provided,
        fontSize: '14px',
        fontFamily: 'Open Sans, sans-serif',
        letterSpacing: '0.6px',
        color: 'rgba(186, 188, 193, 1)',
    }),
    indicatorsContainer: (provided) => ({
        ...provided,
        minHeight: '0',
        height: '100%',
    }),
    input: (provided) => ({
        ...provided,
        margin: '0px',
    }),
    menuList: (provided) => ({
        ...provided,
        paddingTop: 0,
        paddingBottom: 0,
    }),
};

export const EDIT_OPERATION_STYLE = {
    container: (provided) => ({
        ...provided,
        width: "100%",
    }),
    control: (provided) => ({
        ...provided,
        borderRadius: '10px',
        height: '100%',
        border: '1px solid rgba(221, 223, 226, 1)',
    }),
    placeholder: (provided) => ({
        ...provided,
        fontSize: '13.3px',
        fontFamily: 'Open Sans, sans-serif',
        fontWeight: '600',
        letterSpacing: '0.6px',
        color: 'rgba(186, 188, 193, 1)',
    })
}

export const EDIT_CONTENT_STYLE = {
    container: (provided) => ({
        ...provided,
        width: "100%",
        zIndex: 0
    }),
    control: (provided) => ({
        ...provided,
        borderRadius: '10px',
        height: '100%',
        border: '1px solid rgba(221, 223, 226, 1)',
    }),
    placeholder: (provided) => ({
        ...provided,
        fontSize: '13.3px',
        fontFamily: 'Open Sans, sans-serif',
        fontWeight: '600',
        letterSpacing: '0.6px',
        color: 'rgba(186, 188, 193, 1)',
    })
}