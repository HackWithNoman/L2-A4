const baseURL = process.env.NEXT_PUBLIC_API_URL;

export const categorieService = {
  getCategories: async () => {
    const res = await fetch(`${baseURL}/categories`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });
    const data = await res.json();

    return data;
  },

  deleteCategory: async (categoryId: number) => {
    const res = await fetch(`${baseURL}/admin/categories/${categoryId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
    });

    return res;
  },
};
