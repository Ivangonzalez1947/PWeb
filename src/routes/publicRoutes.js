const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.render("pages/index");
});

router.get("/products", (req, res) => {
  res.render("pages/product");
});

router.get("/cart", (req, res) => {
  res.render("pages/cart");
});

router.get("/checkout", (req, res) => {
  res.render("pages/checkout");
});

module.exports = router;
