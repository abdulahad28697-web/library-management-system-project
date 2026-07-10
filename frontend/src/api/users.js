import api from "./api";

export const getUsers = (search) => {
  return api.get("/users/", {
    params: search ? { search } : {},
  });
};

export const getUserProfile = (id) => {
  return api.get(`/users/${id}`);
};

export const updateUserStatus = (id, isActive) => {
  return api.put(`/users/${id}/status`, {
    isActive,
  });
};

export const deleteUser = (id) => {
  return api.delete(`/users/${id}`);
};
