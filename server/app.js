const dotenv = require("dotenv");
dotenv.config(); // Cấu hình biến môi trường từ file .env
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const { default: axios } = require("axios");
const { js2xml } = require("xml-js");

// Kết nối đến cơ sở dữ liệu MongoDB
// connectDB();

const app = express();

app.use(cors());

app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// Ghi log request ra console, hỗ trợ debug (chế độ dev)
app.use(morgan("dev"));

// Định nghĩa các tuyến API
// app.use("/api", CartRouter);

app.post("/api/addManifest", async (req, res) => {
  try {
    // 1. Gọi API addManifest
    const addManifestPayload = {
      
      ...req.body,
      ApiToken: "ec6a6029d1f29ba1567b9fa4d144c7f0"
    };
    console.log("Request payload for addManifest:", addManifestPayload);


    const addManifestRes = await axios.post(
      "https://uat.asendiahk.com/openapi/user/1.2/addManifest",
      addManifestPayload,
      
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    console.log("Response from addManifest API:", addManifestRes.data);
    

    // 2. Kiểm tra nếu thành công mới gọi tiếp getMailbag
    if (addManifestRes.data.Status == "success") 
      {
      const getMailbagPayload = {
        ApiToken: "ec6a6029d1f29ba1567b9fa4d144c7f0",
        ...req.body,
      };

      const getMailbagRes = await axios.post(
        "https://uat.asendiahk.com/openapi/user/1.2/getMailbag",
        getMailbagPayload,
        {
          headers: { "Content-Type": "application/json" },
          responseType: "arraybuffer", // Đảm bảo nhận dữ liệu nhị phân
        }
      );
      console.log("Response from getMailbag API:", getMailbagRes.data);

      const pdfBase64 = Buffer.from(getMailbagRes.data, "binary").toString(
        "base64"
      );

      // Trả về cả 2 kết quả
      return res.status(200).json({
        addManifest: addManifestRes.data,
        getMailbag: pdfBase64,
      });
    } else {
      // Nếu addManifest thất bại thì trả kết quả luôn, không gọi getMailbag
      return res.status(400).json({
        message: "addManifest failed",
        addManifest: addManifestRes.data,
      });
    }
  } catch (error) {
    console.error("Error:", error.message);
    return res.status(500).json({ error: "Failed to call partner API" });
  }
});

// app.post("/api/addManifest", async (req, res) => {
//   try {
//     const requestData = {
//       ...req.body,
//       ApiToken: "ec6a6029d1f29ba1567b9fa4d144c7f0"
//     };

//     const partnerResponse = await axios.post(
//       "https://uat.asendiahk.com/openapi/user/1.2/addManifest",
//       requestData,
//       {
//         headers: { "Content-Type": "application/json" }
//       }
//     );

//     res.status(200).json(partnerResponse.data);
//     console.log("Response from partner API:", partnerResponse.data);
//   } catch (error) {
//     console.error("Error:", error.message);
//     res.status(500).json({ error: "Failed to call partner API" });
//   }
// });

// app.post("/api/getMailbag", async (req, res) => {
//   try {
//     const requestData = {
//       ApiToken: "ec6a6029d1f29ba1567b9fa4d144c7f0"
//     };

//     const partnerResponse = await axios.post(
//       "https://uat.asendiahk.com/openapi/user/1.2/getMailbag",
//       requestData,
//       {
//         headers: { "Content-Type": "application/json" }
//       }
//     );

//     res.status(200).json(partnerResponse.data);
//     console.log("Response from partner API:", partnerResponse.data);
//   } catch (error) {
//     console.error("Error:", error.message);
//     res.status(500).json({ error: "Failed to call partner API" });
//   }
// });

//Middleware xử lý lỗi chung (error handling middleware)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal Server Error" });
});

// Middleware xử lý route không tồn tại (404)
app.use((req, res) => {
  res.status(404).json({ message: "API not found" });
});

module.exports = app;
