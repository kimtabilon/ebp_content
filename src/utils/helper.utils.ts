import axios from "axios";

export const getProductList = async (skip: number, limit: number) => {
  try {
    const data = {
      filter: {},
      attr: {
        _id: 0,
        sku: 1,
        upc: 1,
        manufacturer_map: 1,

        category_class: 1,
        category_class_l2: 1,
        category_class_l3: 1,
      },
      skip,
      sort: {},
      limit,
    };

    const url = "https://console.ecommercebusinessprime.com/api/v3/query";

    console.log(url);

    const response = await axios.post(
      url,
      data,
      { headers: { "Content-Type": "application/json" }, maxBodyLength: Infinity }
    );

    console.log(`Product List res: ${response.data.success}`);

    return response.data; // ✅ Important: return the data
  } catch (error) {
    console.error("Error fetching standard Product List:", error);
    return []; // fallback empty array
  }
}