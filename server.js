const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "products.json");

// Middleware
app.use(cors());
app.use(express.json());

// Helper functions for JSON storage
function readData() {
  try {
    const data = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading data file:", error);
    return [];
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing data file:", error);
    return false;
  }
}

// Routes

// GET /products - Fetch all products
app.get("/products", (req, res) => {
  const products = readData();
  res.json(products);
});

// POST /products - Store a new product
app.post("/products", (req, res) => {
  const products = readData();
  const newProduct = req.body;

  // Simple ID generation
  newProduct.id = Date.now().toString();

  products.push(newProduct);

  if (writeData(products)) {
    res.status(201).json(newProduct);
  } else {
    res.status(500).json({ error: "Failed to save product" });
  }
});

// PUT /products/:id - Update a product
app.put("/products/:id", (req, res) => {
  const products = readData();
  const { id } = req.params;
  const updateData = req.body;

  const index = products.findIndex((p) => p.id === id);

  if (index !== -1) {
    // Update fields
    products[index] = { ...products[index], ...updateData, id }; // Ensure ID doesn't change

    if (writeData(products)) {
      res.json(products[index]);
    } else {
      res.status(500).json({ error: "Failed to save updated product" });
    }
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
