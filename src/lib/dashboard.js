export function getDashboardPath(role) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";

    case "operator":
      return "/dashboard/operator";

    case "patient":
    default:
      return "/dashboard/patient";
  }
}