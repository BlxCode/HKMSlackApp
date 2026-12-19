import { App } from "@slack/bolt";
import { config } from "dotenv";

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
    app.logger.info("Slack bot booted")
})();