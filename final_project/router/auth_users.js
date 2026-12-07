
const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

// true if the username is not taken
const isValid = (username) => !users.some(u => u.username === username);

const authenticatedUser = (username, password) =>
  users.some(u => u.username === username && u.password === password);

regd_users.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Username and password are required" });
  if (!authenticatedUser(username, password))
    return res.status(401).json({ message: "Invalid username or password" });

  const accessToken = jwt.sign({ username }, "access", { expiresIn: "1h" });
  req.session.authorization = { accessToken, username };
  return res.status(200).json({ message: "User successfully logged in" });
});

regd_users.put("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const review = req.query.review || req.body.review;
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (!review) return res.status(400).json({ message: "Review is required" });

  book.reviews[req.user.username] = review;
  return res.status(200).json({ message: "Review added/updated successfully", reviews: book.reviews });
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  const username = req.user.username;
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (!book.reviews[username]) return res.status(404).json({ message: "Review not found" });

  delete book.reviews[username];
  return res.status(200).json({ message: `Review for ISBN ${req.params.isbn} deleted successfully` });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;

