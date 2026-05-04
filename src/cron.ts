import { CronJob } from "cron";
import Logger from "./models/Logger.ts";

import ContentCtrl from './content.controller.ts';

const createJob = (schedule: string, name: string, task: () => Promise<void>) => {
  return new CronJob(
    schedule,
    async () => {
      const start = new Date();
      console.log(`[CRON START] ${name} - ${start.toISOString()}`);
     
      if(!['getAllocateOrders','removeDsOrders'].includes(name)) {
        Logger.create({ from: 'cron_start', info: name });
      }

      try {
        await task();
        console.log(
          `[CRON SUCCESS] ${name} finished at ${new Date().toISOString()}`
        );
      } catch (err) {
        Logger.create({ from: 'cron_error', info: { name, err } });
        console.error(`[CRON ERROR] ${name}`, err);
      }
    },
    null,
    false,
    "America/Los_Angeles"
  );
};

export const RunCronJob = () => {
  createJob("1 1 * * *", "clearLogger", ContentCtrl.clearLogger).start();
  createJob("*/5 * * * *", "icecatCrawler", ContentCtrl.icecatCrawler).start();
};