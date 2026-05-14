const fs = require('fs/promises');
const path = require('path');

const productsFilePath = path.join(__dirname, '../data/products.json');

async function getAllProducts() {
  const fileContent = await fs.readFile(productsFilePath, 'utf-8');
  return JSON.parse(fileContent);
}

async function getProductById(id) {
  const products = await getAllProducts();
  return products.find((product) => product.id === id);
}

async function saveAllProducts(products) {
  await fs.writeFile(productsFilePath, JSON.stringify(products, null, 2));
}

async function createProduct(product) {
  const products = await getAllProducts();
  products.push(product);
  await saveAllProducts(products);
  return product;
}

async function updateProduct(id, updatedProduct) {
  const products = await getAllProducts();
  const productIndex = products.findIndex((product) => product.id === id);

  if (productIndex === -1) {
    return null;
  }

  products[productIndex] = updatedProduct;
  await saveAllProducts(products);

  return updatedProduct;
}

async function deleteProduct(id) {
  const products = await getAllProducts();
  const productExists = products.some((product) => product.id === id);

  if (!productExists) {
    return false;
  }

  const filteredProducts = products.filter((product) => product.id !== id);
  await saveAllProducts(filteredProducts);

  return true;
}

module.exports = {
  getAllProducts,
  getProductById,
  saveAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};