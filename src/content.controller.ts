import axios from "axios";
import type { Request, Response } from "express";
import fs from "fs";
import path from 'path';

import "dotenv/config";

import Content from "./models/Content.ts";
import Product from "./models/Product.ts";

import { getProductList } from "./utils/helper.utils.ts";
import { icecatCrawler } from "./utils/icecat.utils.ts";

class ContentCtrl {

	query = async (req: Request, res: Response) => {
	    try {
	      const { filter = {}, attr = {}, sort = {}, skip = 0, limit = 50 } = req.body;

	      console.log("Filter:", filter);
	      console.log("Projection:", attr);
	      console.log("Sort:", sort);
	      console.log("Limit:", limit);

	      const result = await Content
	      	.find(filter, attr)
	      	.sort(sort)
	      	.skip(Number(skip))
	      	.limit(Number(limit));

	      return res.status(200).json({
	        success: true,
	        count: result.length,
	        data: result,
	      });
	    } catch (error) {
	      return res.status(500).json({
	        success: false,
	        message: "Query failed",
	        error,
	      });
	    }
	}

	icecatCrawler = async() => {
			console.log(" ======== start icecat crawler =======");

			const products = await Product
				.find({ 
					"content_path.icecatlive": { $exists:false }
				})
				.limit(100);

			for(const product of products) {
				await icecatCrawler(product);
			}
			
	}

	generateList = async() => {
		console.log("Loading product list. Please wait...");
    console.time("Total Runtime");

    const startTime = Date.now();

    let nextPage = true;
    let processed = 0;
    const batchSize = 1000;
    const limit = 5000;
    let skip = 0;

    while(nextPage) {
      const productList = await getProductList(skip,limit);
      const products = productList.data;

      if(products.length < limit) nextPage = false;
      skip += products.length;

      console.log(`Total products fetched: ${products.length}`);
      let rows = [];

      for (const p of products) {
        rows.push({
          sku: p.sku,
          upc: p.upc || "",

          manufacturer: p.manufacturer_map || "",

          category1: p.category_class || "",
          category2: p.category_class_l2 || "",
          category3: p.category_class_l3 || ""
        });

        processed++;

        if (rows.length >= batchSize) {

          const batchStart = Date.now();

          await Product.insertMany(rows); // bulk insert

          console.log(
            `Inserted ${processed}/${products.length} | batch runtime: ${Date.now() - batchStart} ms`
          );

          rows = [];
        }
      }

      // final batch
      if (rows.length > 0) {
        await Product.insertMany(rows);
      }
    }

    const totalRuntime = Date.now() - startTime;

    console.log(`Finished ${processed} products`);
    console.log(`Total runtime: ${(totalRuntime / 1000).toFixed(2)} seconds`);

    console.timeEnd("Total Runtime");
	}

}

export default new ContentCtrl();