import { App } from "@slack/bolt";
import { config } from "dotenv";

import { io } from "socket.io-client";


config();
const HKMServer = io("https://test-api.blxm.me", {
  path: "/hackameter",
  autoConnect: true,
  transports: ["websocket"],
});
HKMServer.on("connect", () => {
  console.log("Connected to HackaMeter server.");
});
HKMServer.on("disconnect", () => {
  console.log("Disconnected from HackaMeter server.");
});
const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});
(async () => {
  await app.start(process.env.PORT || 3167);
  app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel == process.env.SLACK_CHANNEL) {
      await say(`Welcome <@${event.user}> to the #HackaMeter channel!`);
    }
  });
  app.command("/hackameterping", async ({ command, ack, respond }) => {
    // Acknowledge command request
    console.log("Received /hackameterping command from Slack.");
    await ack();
    const startingTime = Date.now();
    console.log("Pinging HackaMeter server...");

    HKMServer.emit("ping");

    HKMServer.once("pong", async () => {
      const endTime = Date.now();
    console.log("Received pong from HackaMeter server.");

      const timeTook = endTime - startingTime;
      await respond(`Pong! Took ${timeTook}ms.`);
    });
  });





  app.command("/hackameterpoints", async ({ command, ack, respond }) => {
    console.log(command, "command");
    await ack();
    let user = command.text;
    if(!user) {
      await respond("Please provide a hackatime username to get points for. Example: `/hackameterpoints zrl`");
      return;
    }
  HKMServer.emit("getPointsOfUser", command.text);

    HKMServer.once("pointsOfUser", async (data) => {
      if(data.error) {
        await respond(`Error: ${data.error}`);
      } else {
        await respond(`User ${data.userIdToFetch} has ${data.points} points.`);
      }

    });

  });
  app.logger.info("Slack bot booted");
})();
