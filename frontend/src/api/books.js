import api from "./api";

export const getBooks = () => {
  return api.get("/books/");
};

export const searchBooks = (search) => {
  return api.get("/books/search", {
    params: { search },
  });
};

export const getBook = (id) => {
  return api.get(`/books/${id}`);
};

export const createBook = (bookData) => {
  return api.post("/books/", bookData);
};

export const updateBook = (id, bookData) => {
  return api.put(`/books/${id}`, bookData);
};

export const deleteBook = (id) => {
  return api.delete(`/books/${id}`);
};
