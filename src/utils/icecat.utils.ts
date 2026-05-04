import axios from "axios";
import fs from "fs";
import path from 'path';
import { parseStringPromise } from "xml2js";

import "dotenv/config";

import Product from "../models/Product.ts";

export const icecatCrawler = async(product: any) => {
	console.log(" crawl ", product.sku);

	try {
		const response = await axios
		.get(
			`https://data.Icecat.biz/xml_s3/xml_server3.cgi?prod_id=${product.sku};vendor=${product.manufacturer};lang=en;output=productxml`, {
			// `https://data.Icecat.biz/xml_s3/xml_server3.cgi?prod_id=UN43DU7200FXZA;vendor=SAMSUNG;lang=en;output=productxml`, {
		  auth: {
		    username: process.env.ICECAT_USER,
		    password: process.env.ICECAT_PASS,
		  },
		});		

		const xml = response.data;

    // Remove XML namespace prefixes (like soap:)
    const cleanedXml = xml.replace(
      /(<\/?)(\w+):([^>]*>)/g,
      "$1$2$3"
    );

		const parsed = await parseStringPromise(cleanedXml, {
      explicitArray: false,
		  ignoreAttrs: false,
		  mergeAttrs: true,   // 👈 flattens attributes into object
		  trim: true
    });

    const content = parsed["ICECAT-interface"].Product;

    let filePath = '';

    if(content.Code=="1") {
    	delete content.CategoryFeatureGroup;
    	const dirPath = path.join('./files/icecatlive-shortcut');
	    if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
	    filePath = path.join(dirPath, `${product.sku.replace(/[^a-zA-Z0-9]/g, "")}.json`);
	    
	    fs.writeFileSync(filePath, JSON.stringify(content), 'utf8');
    } else {
    	filePath = content.ErrorMessage;
    }

    console.log(filePath);

    if (!product.content_path) product.content_path = {};

    product.content_path.icecatlive = filePath;
    await product.save();
		// console.log(JSON.stringify(product, null, 2));

	} catch(e) { console.log(e) }
}