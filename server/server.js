//import expresss framework
import express from "express";

//crreat an instance of an express application
const app = express();

//DEFINE THE PROT THE BACKEND WILL LISTEN ON
const PORT = 3001;
//creat a get endpoin to test the server

app.get("/", (req, res) =>{

    //send a response back to the client
    res.send("The backend is running");

});

app.listen(PORT,() => {
    console.log(`server is running on port ${PORT}`);
});
