import { App } from "@slack/bolt";
import { config } from "dotenv";

import { io } from "socket.io-client";

const HKMServer = io("https://test-api.blxm.me",{
     path: "/hackameter",
    autoConnect: true,
    transports: ["websocket"],
})

config();

const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
  
    });
(async () => {
    await app.start(process.env.PORT || 3167);
    app.event("member_joined_channel",async({event,say}) =>{
        if (event.channel == process.env.SLACK_CHANNEL){
            await say(`Welcome <@${event.user}> to the #HackaMeter channel!`)
        }
    })
    app.command('/hackaMeterPing', async ({ command, ack, respond }) => {
  // Acknowledge command request
  await ack();
  const startingTime =  Date.now()


  HKMServer.emit("ping")
  
HKMServer.once("pong",()=>{
const endTime = Date.now()

const timeTook = endTime - startingTime;
respond(`Pong! Took ${timeTook}ms.`)
})
});
    app.logger.info("Slack bot booted")
})();