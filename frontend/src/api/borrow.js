import api from "./api";

export const borrowBook = (userId, bookId) => {
  return api.post("/borrow/", {
    user_id: userId,
    book_id: bookId,
  });
};

export const returnBook = (borrowId) => {
  return api.put(`/borrow/return/${borrowId}`);
};

export const getBorrowRecords = () => {
  return api.get("/borrow/records");
};

export const getDashboardStats = () => {
  return api.get("/borrow/dashboard");
};
