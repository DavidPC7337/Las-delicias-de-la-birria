import Toastify from "toastify-js";

export const showToast = (message: string, type: "success" | "error") => {
  Toastify({
    text: message,
    duration: 3000,
    gravity: "top",
    position: "right",
    style: {
      background: type === "success" ? "#000000" : "#bd1d1d",
      color: "#ffffff",
      borderRadius: "12px",
      fontWeight: "bold",
      fontSize: "14px",
      boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
    },
  }).showToast();
};
