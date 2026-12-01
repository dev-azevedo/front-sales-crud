import Swal from "sweetalert2";

// Destructive confirmations only. Same visual language as the app.
export const confirmDelete = async (title, text) => {
  const result = await Swal.fire({
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    reverseButtons: true,
    focusCancel: true,
    confirmButtonColor: "#B42318",
    cancelButtonColor: "#6E6E73",
    confirmButtonText: "Excluir",
    cancelButtonText: "Cancelar",
  });

  return result.isConfirmed;
};
