//importing modules
import express from "express";
import ContentCtrl from './content.controller.ts'

//initiating the router
export const ContentRouter = express.Router()

ContentRouter.post("/query", ContentCtrl.query);
ContentRouter.get("/icecatCrawler", ContentCtrl.icecatCrawler);
ContentRouter.get("/generateList", ContentCtrl.generateList);