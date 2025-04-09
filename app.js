const express = require('express');
const app = express();
const mysql  = require('mysql2');
const serverSession = require('express-session');
const path = require('path');
const nonregRoutes = require('./routes/nonreg');
const adminRoutes = require('./routes/admin');

const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'web_dev',  //DB name
    port: '3306',
});

app.use(serverSession({
    secret: "my123books",
    saveUninitialized: true,
    cookie: { maxAge: 1000*60*60*1 },
    resave: false,
}));

const users = [{
    uID: '201',
    user: 'john',
    pw: 'jb321',
}, {
    uID: '202',
    user: 'el',
    pw: '123el',
}];

app.use(express.urlencoded({extended: true}));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// Remove inline /books and /book/:myid routes and load routes from the external modules.
app.use('/', nonregRoutes);
app.use('/', adminRoutes);

app.listen(3000, () => { 
    console.log("server started on: http://localhost:3000/");
});