const express = require("express");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(express.static("./public"));

const JWT_secret = "aryan12345";

const DB_file= "./user.json";

function readDB(){
    const data = fs.readFileSync(DB_file,"utf-8");
    console.log(data)
    const parsed = JSON.parse(data);
    return parsed;
}

function writeDB(data){
    fs.writeFileSync(DB_file,JSON.stringify(data,null,2));
}

app.post("/signup", function (req,res){
    const DB = readDB();
    const { username , password} = req.body;
    console.log(DB);

    const user = DB.users.find(user => user.username === username && user.password === password);
    if(user){
        
        res.status(409).send({
            msg:"User already exists"
        })
    }
    else{
        DB.users.push({
            username,
            password,
            task:[]
        })

        writeDB(DB);
        console.log(DB);
        const token = jwt.sign({
            username
        },JWT_secret);

        res.send({
            token:token
        })
    }
    
})

app.post("/signin", function (req,res){
    const DB = readDB();
    const { username , password} = req.body;
    console.log(DB);

    const user = DB.users.find(user => user.username === username && user.password === password);
    console.log(user);
    if(user){
        const username = user.username;

        const token = jwt.sign({
            username
        },JWT_secret);

        res.send({
            token:token
        })
    }
    else{
        res.status(403).send({
            msg:"invalid  Cdredentials"
        })
    }
})

function auth(req,res,next){
    const token = req.headers.authorization;
    const user = jwt.verify(token,JWT_secret);
    
    if(user.username){
        req.username=user.username
        next()
    }
    else{
        res.status(401).send({
            msg:"unauthorized"
        })
    }
}

app.post("/add",auth, function (req,res){
    const username = req.username;
    const task = req.body.task;

    const DB = readDB();

    const user = DB.users.find(user => user.username === username);

    if(user){
        user.task.push(task);
        writeDB(DB);

        res.send({
            msg:"Task added"
        })
    }
    else{
        res.status(403).send({
            msg:"error adding task"
        })
    }

})

app.get("/userinfo", auth,function (req,res){
    let DB = readDB();

    username = req.username;
    user = DB.users.find(user=> user.username===username);

    if(user.task){
        res.send({
            username:user.username,
            task:user.task
        })
    }
    else{
        res.status(204).send({
            msg:"No task"
        })
    }
})

app.post("/delete",auth,function (req,res){

    const to_delete = req.body.task;
    const username = req.username;

    let DB = readDB();
    //console.log(DB.users)                             
    let   user  =  DB.users.find( user => user.username === username);
    //console.log(user);
    let taskref = user.task;
    const index = taskref.indexOf(to_delete)

    if(index!=-1){

        taskref.splice(index,1);
        writeDB(DB);

        res.send({
            msg:"Task deleted"
        })
    }
    else{
        res.status(404).send({
            error:"No such task to delete"
        })
    }

    

})

app.post("/edit",auth,function (req,res){
    const to_edit = req.body.task;
    const update = req.body.update;
    const username = req.username;

    let DB = readDB();
    //console.log(DB.users)                             
    let   user  =  DB.users.find( user => user.username === username);
    //console.log(user);
    let taskref = user.task;
    const index = taskref.indexOf(to_edit)

    if(index!=-1){

        taskref[index]=update;
        writeDB(DB);

        res.send({
            msg:"Task edited"
        })
    }
    else{
        res.status(404).send({
            error:"No such task to edit"
        })
    }
})



app.listen(3000)



