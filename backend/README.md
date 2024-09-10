## Overview
This is the backend codebase for data simulator

## Local Deployment
1. Make sure that you are using the correct versions<br/>
    node: v18.0.0<br/>
    npm: 8.6.0<br/>
    To install npm and node, you can refer to [this article](https://changelog.com/posts/install-node-js-with-homebrew-on-os-x)<br/>
    To change node version, you can use nvm: https://github.com/nvm-sh/nvm<br/>
    To uppdate npm version, you can use [npm itself](https://docs.npmjs.com/try-the-latest-stable-version-of-npm)
2. run `npm install`
3. run `npm start`

## APIs
### /getUserTokens
```
Description: this API returns the access token and refresh token of a user given the user's email and name
File Path: ./routes/authRoutes
Method: GET
Params: {
    email, // <String> email of the user
    name, // <String> name of the user
}
Response:
1. if the user exists in the database
{
    status: SUCCESS, // <String> status of the response
    res: {
        accessToken, // <String> access token of the user
        refreshToken, // <String> refresh token of the user
    }
}
2. if the user doesn't exist in the database
{
    status: NO_USER_EMAIL, // <String> status of the response
}
3. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /setNewUser
```
Description: this API inserts a new user into the user_info table
File Path: ./routes/authRoutes
Method: POST
Params: {
    email, // <String> email of the user
    name, // <String> name of the user
    type, // <Enum{researcher, participant}> type of the user
}
Response:
1. if the new user is successfully inserted into the table
{
    status: SUCCESS, // <String> status of the response
    res: {
        accessToken, // <String> access token of the user
        refreshToken, // <String> refresh token of the user
    }
}
2. if the user already exists in the table
{
    status: ERROR, // <String> status of the response
}
3. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getAccessTokenFromRefreshToken
```
Description: this API gets a new access token from a valid refresh token
File Path: ./routes/authRoutes
Method: POST
Params: {
    refreshToken, // <String> a valid refresh token
}
Response:
1. if a new access token is issued successfully
{
    status: SUCCESS, // <String> status of the response
    res: {
        accessToken, // <String> access token that carries the same payloads as those of the refresh token
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getUserFromToken
```
Description: this API gets user information(email, name, type) given the access token of the user
File Path: ./routes/authRoutes
Method: GET
Params: {
    accessToken, // <String> a valid access token
}
Response:
1. if user info is successfully retrieved from the access token
{
    status: SUCCESS, // <String> status of the response
    res: {
        user: {
            email, // <String> email of the user
            name, // <String> name of the user
            type, // <Enum{researcher, participant}> type of the user
        }
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getGroups
```
Description: this API gets groups given the email of the creator
File Path: ./routes/dashboardRoutes
Method: GET
Params: {
    email, // <String> email of the creator
}
Response:
1. if groups are succesfully retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        groups: [{
            group_id, // <String> id of the group
            title, // <String> title of the group
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getSessions
```
Description: this API gets sessions given a group id
File Path: ./routes/dashboardRoutes
Method: GET
Params: {
    groupId, // <String> id of the group
}
Response:
1. if sessions are succesfully retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        sessions: [{
            type, // <Enum{stream, video, chat}> type of the session 
            title, // <String> title of the session
            session_id, // <String> id of the session
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /createGroup
```
Description: this API creates a new group
File Path: ./routes/dashboardRoutes
Method: POST
Params: {
    email, // <String> email of the creator
}
Response:
1. if a new group is successfully created
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /editGroup
```
Description: this API edits the title of a group
File Path: ./routes/dashboardRoutes
Method: POST
Params: {
    groupId, // <String> id of the group to be altered
    title, // <String> new title of the group
}
Response:
1. if the title is successfully altered
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deleteGroup
```
Description: this API deletes a group
File Path: ./routes/dashboardRoutes
Method: POST
Params: {
    groupId, // <String> id of the group to be deleted
}
Response:
1. if the group is successfully deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /createSession
```
Description: this API creates a new session
File Path: ./routes/dashboardRoutes
Method: POST
Params: {
    groupId, // <String> id of the group that contains the new session
    email, // <String> email of the creator
}
Response:
1. if the session is successfully created
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deleteSession
```
Description: this API deletes a session
File Path: ./routes/dashboardRoutes
Method: POST
Params: {
    sessionId, // <String> id of the session to be deleted
}
Response:
1. if the session is successfully deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getActions
```
Description: this API get all actions of a session
File Path: ./routes/actionRoutes
Method: GET
Params: {
    sessionId, // <String> id of the session
}
Response:
1. if the actions are successfully retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        actions: [{
            action_id, // <String> id of the action
            name, // <String> name of the action
            type, // <Enum{filled, outlined, round, sharp, two-tone}> type of the action icon
            color, // <String> color of the action icon in #xxxxxx
            icon, // <String> name of the action icon
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /addAction
```
Description: this API creates a new default action
File Path: ./routes/actionRoutes
Method: POST
Params: {
    sessionId, // <String> id of the session
}
Response:
1. if a new default action is created
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /editAction
```
Description: this API edits an action
File Path: ./routes/actionRoutes
Method: POST
Params: {
    actionId, // <String> id of the action to be editted
    name, // <String> new name of the action
    color, // <String> new color of the action
    type, // <Enum{filled, outlined, round, sharp, two-tone}> new type of the action
    icon, // <String> new icon name of the action
}
Response:
1. if the action is editted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deleteAction
```
Description: this API deletes an action
File Path: ./routes/actionRoutes
Method: POST
Params: {
    actionId, // <String> id of the action to be deleted
}
Response:
1. if a new default action is deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getMessages
```
Description: this API get all messages of a session
File Path: ./routes/messageRoutes
Method: GET
Params: {
    sessionId, // <String> id of the session
}
Response:
1. if the messages are successfully retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        messages: [{
            message_id, // <String> id of the message
            name, // <String> name of the sender
            time, // <String> time when the message was sent
            message, // <String> content of the message
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /addMessage
```
Description: this API creates a new message
File Path: ./routes/messageRoutes
Method: POST
Params: {
    sessionId, // <String> id of the session
    message, // <String> content of the message
    name, // <String> sender of the message
}
Response:
1. if the new message is added
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /editMessage
```
Description: this API edits an action
File Path: ./routes/messageRoutes
Method: POST
Params: {
    messageId, // <String> id of the message to be editted
    message, // <String> new content of the message
}
Response:
1. if the action is editted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deleteMessage
```
Description: this API deletes a message
File Path: ./routes/messageRoutes
Method: POST
Params: {
    messageId, // <String> id of the message to be deleted
}
Response:
1. if the message is deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getPixels
```
Description: this API get all pixels of a session
File Path: ./routes/pixelRoutes
Method: GET
Params: {
    sessionId, // <String> id of the session
}
Response:
1. if the pixels are successfully retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        pixels: [{
            color, // <String> color of the pixel
            name, // <String> name of the participant who clicked on the pixel
            time, // <String> time when the participant clicked on the pixel 
            pixel_id, // <String> id of the pixel
            x, // <String> x coordinate of the pixel
            y, // <String> y coordinate of the pixel
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /addPixel
```
Description: this API creates a new pixel record
File Path: ./routes/pixelRoutes
Method: POST
Params: {
    sessionId, // <String> id of the session
    name, // <String> the participant who clicked on the pixel
    color, // <String> color of the pixel
    x, // <String> x coordinate of the pixel
    y, // <String> y coordinate of the pixel
}
Response:
1. if the new pixel is added
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deletePixel
```
Description: this API deletes a pixel
File Path: ./routes/pixelRoutes
Method: POST
Params: {
    pixelId, // <String> id of the pixel to be deleted
}
Response:
1. if the pixel is deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getSessionInfo
```
Description: this API gets detailed info about a session
File Path: ./routes/sessionInfoRoutes
Method: GET
Params: {
    sessionId, // <String> id of the session
}
Response:
1. if the session id is valid
{
    status: SUCCESS, // <String> status of the response
    res: {
        sessionInfo: {
            title, // <String> title of the session 
            scope, // <String> an empty string or a JSON.stringify(['user-email1', 'user-email2'])
            type, // <Enum{stream, video, chat}> type of the session
            source, // <String> source of the video for session with type either stream or video
            track // <Enum{yes, no}> whether participants' action of clicking on the video is instrumented
        }
    }
}
2. if the session id is invalid
{
    status: INVALID_SESSION_ID, // <String> status of the response
}
3. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /editSessionInfo
```
Description: this API edits info about a session
File Path: ./routes/sessionInfoRoutes
Method: POST
Params: {
    sessionId, // <String> id of the session
    title, // <String> new title (optional)
    scope, // <String> new scope that is JSON.stringified (optional)
    source, // <String> new source (optional)
    track, // <Enum{yes, no}> new track (optional)
    type, // <Enum{stream, video, chat}> new type (optional)
}
Response:
1. if the session id is valid
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getAllParticipants
```
Description: this API retrieves all of the participants in the system
File Path: ./routes/sessionInfoRoutes
Method: GET
Params: {}
Response:
1. if participants are retrieved
{
    status: SUCCESS, // <String> status of the response
    res: {
        participants: [
            {
                email, // <String> email of the participant
                name, // <String> name of the participant
            }
        ]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /uploadVideo
```
Description: this API uploads a video for a live session
File Path: ./routes/sessionInfoRoutes
Method: POST
Params: {
    sessionId(request body): id of the session, // <String> status of the response
    video(request files): the video file
}
Response:
1. the vidoe is successfully uploaded
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getVideoInfo
```
Description: this API retrives the name of an uploaded video
File Path: ./routes/sessionInfoRoutes
Method: GET
Params: {
    sessionId: id of the session, // <String> status of the response
}
Response:
1. the vidoe is successfully uploaded
{
    status: SUCCESS, // <String> status of the response
    res: {
        name, // <String> name of the video
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /deleteVideo
```
Description: this API deletes an uploaded video associated with a session
File Path: ./routes/sessionInfoRoutes
Method: POST
Params: {
    sessionId: id of the session, // <String> status of the response
}
Response:
1. the vidoe is successfully deleted
{
    status: SUCCESS, // <String> status of the response
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```
<br><br/>
### /getParticipantSessions
```
Description: this API retrives all sessions accessible to a participant
File Path: ./routes/dashboardRoutes
Method: GET
Params: {
    email, // <String> email of the participant
}
Response:
1. the sessions are successfully retrived
{
    status: SUCCESS, // <String> status of the response
    res: {
        sessions: [{
            session_id, // <String> id of the session
            title, // <String> title of the session
            type, // <Enum{stream, video, chat}> type of the session
        }]
    }
}
2. other errors
{
    status: ERROR, // <String> status of the response
}
```