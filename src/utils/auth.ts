export const isAdmin = () => {
    return localStorage.getItem("admin-token") === "secure123"; // Customize token
  }
  