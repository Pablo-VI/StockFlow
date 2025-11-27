import { useEffect, useState } from "react";
import { Package, TrendingUp, AlertCircle, Plus } from "lucide-react";
import {
  fetchProducts,
  createMovement,
  createProduct,
  type Product,
} from "../services/api";

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Cargar datos del backend
  const loadData = async () => {
    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Función para añadir movimiento (usamos window.prompt por simplicidad ahora)
  const handleMovement = async (productId: number) => {
    const type = window
      .prompt("Escribe IN (entrada) o OUT (salida):")
      ?.toUpperCase();
    if (type !== "IN" && type !== "OUT") return alert("Tipo inválido");

    const qty = window.prompt("Cantidad:");
    if (!qty) return;

    try {
      await createMovement({ productId, type, quantity: Number(qty) });
      loadData(); // Recargar tabla
    } catch (e) {
      console.error(e);
      alert("Error al guardar");
    }
  };

  // Función TRUCO: Botón para crear un producto de prueba rápido
  const handleCreateTestProduct = async () => {
    const name = window.prompt("Nombre del producto:");
    if (!name) return;
    await createProduct({
      name,
      sku: `SKU-${Math.floor(Math.random() * 1000)}`,
      price: 100,
      stock: 0,
    });
    loadData();
  };

  // Cálculos
  const totalStock = products.reduce((acc, p) => acc + p.stock, 0);
  const lowStock = products.filter((p) => p.stock < 5).length;

  if (loading) return <div className="p-10">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Encabezado */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">📦 StockFlow</h1>
          <button
            onClick={handleCreateTestProduct}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={20} /> Nuevo Producto
          </button>
        </div>

        {/* Tarjetas de Métricas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Stock Total</p>
                <h3 className="text-3xl font-bold mt-1">{totalStock}</h3>
              </div>
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Package />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Valor Inventario</p>
                <h3 className="text-3xl font-bold mt-1">
                  ${products.reduce((acc, p) => acc + p.price * p.stock, 0)}
                </h3>
              </div>
              <div className="p-2 bg-green-50 rounded-lg text-green-600">
                <TrendingUp />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Stock Bajo</p>
                <h3 className="text-3xl font-bold mt-1 text-red-600">
                  {lowStock}
                </h3>
              </div>
              <div className="p-2 bg-red-50 rounded-lg text-red-600">
                <AlertCircle />
              </div>
            </div>
          </div>
        </div>

        {/* Tabla de Productos */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="p-4 font-semibold text-gray-600">SKU</th>
                <th className="p-4 font-semibold text-gray-600">Nombre</th>
                <th className="p-4 font-semibold text-gray-600">Precio</th>
                <th className="p-4 font-semibold text-gray-600">Stock</th>
                <th className="p-4 font-semibold text-gray-600">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 text-sm font-mono text-gray-500">
                    {product.sku}
                  </td>
                  <td className="p-4 font-medium">{product.name}</td>
                  <td className="p-4 text-gray-600">${product.price}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock < 5
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {product.stock} un.
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleMovement(product.id)}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Registrar Movimiento
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-400">
                    No hay productos. ¡Crea uno arriba a la derecha!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
