import express from "express";

const app = express();

app.get("/", (req, res) => {
  res.send("Hello from Job-Platform");
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}`);
});
