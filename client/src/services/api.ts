// client/src/services/api.ts

const API_URL = "http://localhost:3000";

export interface Product {
  id: number;
  sku: string;
  name: string;
  price: number;
  stock: number;
}

export const fetchProducts = async (): Promise<Product[]> => {
  const response = await fetch(`${API_URL}/products`);
  if (!response.ok) throw new Error("Error al cargar productos");
  return response.json();
};

export const createMovement = async (data: {
  productId: number;
  type: "IN" | "OUT";
  quantity: number;
}) => {
  const response = await fetch(`${API_URL}/movements`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("Error al crear movimiento");
  return response.json();
};

// Función auxiliar para crear productos rápidos (útil para pruebas)
export const createProduct = async (data: {
  name: string;
  sku: string;
  price: number;
  stock: number;
}) => {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return response.json();
};
