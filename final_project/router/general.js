const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password are required" });
  if (!isValid(username))
    return res.status(409).json({ message: "User already exists" });

  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

public_users.get("/", (req, res) => res.status(200).json(books));

public_users.get("/isbn/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).json(book);
});

public_users.get("/author/:author", (req, res) => {
  const result = Object.values(books).filter(
    b => b.author.toLowerCase() === req.params.author.toLowerCase());
  if (result.length === 0) return res.status(404).json({ message: "No books found for this author" });
  return res.status(200).json(result);
});

public_users.get("/title/:title", (req, res) => {
  const result = Object.values(books).filter(
    b => b.title.toLowerCase() === req.params.title.toLowerCase());
  if (result.length === 0) return res.status(404).json({ message: "No books found with this title" });
  return res.status(200).json(result);
});

public_users.get("/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  return res.status(200).json(book.reviews);
});

// ---- Async/await with Axios ----

// Sends a GET request and returns the data, or throws a clear error
const fetchData = async (path) => {
  try {
    const response = await axios.get(`${BASE_URL}${path}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message);
  }
};

// Get all books
const getAllBooks = async () => await fetchData("/");

// Get book details by ISBN
const getBookByISBN = async (isbn) => await fetchData(`/isbn/${encodeURIComponent(isbn)}`);

// Get books by author
const getBooksByAuthor = async (author) => await fetchData(`/author/${encodeURIComponent(author)}`);

// Get books by title
const getBooksByTitle = async (title) => await fetchData(`/title/${encodeURIComponent(title)}`);

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
