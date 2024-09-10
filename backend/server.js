const { app, server } = require("./app");

app.listen(process.env.PORT, () => console.log(`Example app listening at port:${process.env.PORT}`));

server.listen(process.env.SOCKET_PORT, err => {
    if(err) console.log(err)
    else console.log('Server running on Port', process.env.SOCKET_PORT);
});