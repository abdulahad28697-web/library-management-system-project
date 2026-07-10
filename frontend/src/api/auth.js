import api from "./api";

export const login = (username, password) => {
  const params = new URLSearchParams();
  params.append("username", username);
  params.append("password", password);

  return api.post("/auth/login", params, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
};

export const register = (username, email, password, role = "MEMBER") => {
  return api.post("/auth/register", {
    username,
    email,
    password,
    role,
  });
};

export const checkLibrarianExists = () => {
  return api.get("/auth/librarian-exists");
};
