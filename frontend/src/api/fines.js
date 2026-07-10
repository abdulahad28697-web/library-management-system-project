import api from "./api";

export const getFines = () => {
  return api.get("/fines/");
};

export const createFine = (userId, bookId, amount, reason) => {
  return api.post("/fines/", {
    user_id: parseInt(userId, 10),
    book_id: parseInt(bookId, 10),
    amount: parseFloat(amount),
    reason,
  });
};

export const payFine = (fineId) => {
  return api.put(`/fines/${fineId}/pay`);
};
