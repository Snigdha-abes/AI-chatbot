const app=require("./src/app")
require('dotenv').config()
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require("./src/services/ai.service");

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:5173",
        "https://ai-chatbot-phi-eosin.vercel.app"
      ];
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST"],
    credentials: true
  }
});
const chatHistory=[]
//io=>whole server
//socket=> one user 
//2 built-in events else custom events
//connection event:- when a new user is connected to a server then callback will fire i.e in this case a user connected
//disconnect event
io.on("connection", (socket) => {
 console.log("A user connected")

socket.on("disconnect",()=>{
    console.log("A user disconnected")
})
socket.on("message",(data)=>{
    console.log("Message received");
    console.log(data)
})
//.on pe client fire karta hai i.e postman
//.emit pr server fire karta hai i.e server jab response bheje jaise ai-message-response
socket.on("user-prompt",async (data)=>{
    console.log("Received AI message: ",data)
    chatHistory.push({
        role:"user",
        parts:[{text:data.prompt}]
    })

 const response=await generateResponse(chatHistory)
 chatHistory.push({
    role:"model",
    parts:[{text:response}]
 })
 console.log("AI response: ",response)
 socket.emit("bot-response",response)
 //agar listener on nahi karenge frontend pe to data frontend tak pahunchega nahi

})
});


httpServer.listen(3000,()=>{
    console.log("Server is running on port 3000")
})