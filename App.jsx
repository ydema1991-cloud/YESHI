import React, { useMemo, useState } from "react";
import CartDrawer from "./CartDrawer";
import { loadStripe } from "@stripe/stripe-js";

// Replace with your publishable key in .env.local as VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

// Updated products with images & prices (AUD)
const products = [
  {
    name: "Mango Slices",
    description: "Naturally sweet dried mango slices.",
    price: 8.99,
    image: "https://images.pexels.com/photos/6544432/pexels-photo-6544432.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Tropical", "Classics"],
  },
  {
    name: "Apple Rings",
    description: "Crisp and tangy dried apple rings.",
    price: 7.49,
    image: "https://images.pexels.com/photos/5945735/pexels-photo-5945735.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Classics"],
  },
  {
    name: "Pineapple Chunks",
    description: "Tropical dried pineapple chunks.",
    price: 9.25,
    image: "https://images.pexels.com/photos/4198027/pexels-photo-4198027.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Tropical"],
  },
  {
    name: "Mixed Fruit Medley",
    description: "A colorful mix of dried fruits.",
    price: 12.99,
    image: "https://images.pexels.com/photos/4197917/pexels-photo-4197917.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Mixed"],
  },
  {
    name: "Banana Chips",
    description: "Crispy and naturally sweet dried banana slices.",
    price: 6.99,
    image: "https://images.pexels.com/photos/4197919/pexels-photo-4197919.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Tropical", "Classics"],
  },
  {
    name: "Orange Slices",
    description: "Zesty and tangy dried orange slices.",
    price: 8.5,
    image: "https://images.pexels.com/photos/6156985/pexels-photo-6156985.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Citrus"],
  },
  {
    name: "Lemon Slices",
    description: "Tart and refreshing dried lemon slices.",
    price: 8.5,
    image: "https://images.pexels.com/photos/5945902/pexels-photo-5945902.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Citrus"],
  },
  {
    name: "Strawberries",
    description: "Sweet and juicy dried strawberry halves.",
    price: 11.99,
    image: "https://images.pexels.com/photos/5945903/pexels-photo-5945903.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Berries"],
  },
  {
    name: "Blueberries",
    description: "Deliciously tangy dried blueberries.",
    price: 13.49,
    image: "https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Berries"],
  },
  {
    name: "Grapes (Raisins)",
    description: "Naturally sweet and chewy raisins.",
    price: 6.49,
    image: "https://images.pexels.com/photos/4197916/pexels-photo-4197916.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Classics"],
  },
  {
    name: "Kiwi Slices",
    description: "Tropical tangy dried kiwi slices.",
    price: 9.75,
    image: "https://images.pexels.com/photos/4197918/pexels-photo-4197918.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Tropical"],
  },
  {
    name: "Papaya Chunks",
    description: "Sweet tropical dried papaya chunks.",
    price: 9.25,
    image: "https://images.pexels.com/photos/4197915/pexels-photo-4197915.jpeg?auto=compress&cs=tinysrgb&w=800",
    categories: ["Tropical"],
  },
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const categories = useMemo(() => {
    const setCat = new Set();
    products.forEach((p) => p.categories.forEach((c) => setCat.add(c)));
    return ["All", ...Array.from(setCat)];
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === "All") return products;
    return products.filter((p) => p.categories.includes(activeCategory));
  }, [activeCategory]);

  const addToCart = (product, qty) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.name === product.name);
      if (existing) {
        return prev.map((i) =>
          i.name === product.name ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...product, quantity: qty }];
    });
    setSelectedProduct(null);
    setQuantity(1);
    setCartOpen(true);
  };

  const checkout = async () => {
    if (!cart.length) return;
    const stripe = await stripePromise;
    if (!stripe) {
      alert("Stripe is not configured. Add VITE_STRIPE_PUBLISHABLE_KEY in .env.local");
      return;
    }

    // Choose endpoint: default Netlify Functions path, or override via env var
    const endpoint = import.meta.env.VITE_CHECKOUT_ENDPOINT || "/.netlify/functions/create-checkout-session";

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart }),
    });

    if (!res.ok) {
      const msg = await res.text();
      alert("Checkout error: " + msg);
      return;
    }

    const data = await res.json();
    const { error } = await stripe.redirectToCheckout({ sessionId: data.id });
    if (error) alert(error.message);
  };

  return (
    <div className="font-sans bg-gray-50 min-h-screen">
      {/* Navbar */}
      <nav className="flex justify-between items-center bg-white px-6 py-4 shadow">
        <h1 className="text-2xl font-bold text-yellow-700">Yeshi&apos;s Fruit Craft</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCartOpen(true)}
            className="relative bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
          >
            Cart ({cart.reduce((acc, item) => acc + item.quantity, 0)})
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative text-center py-20 px-4 bg-gradient-to-b from-yellow-100 to-transparent">
        <h1 className="text-5xl font-extrabold mb-4 text-yellow-900">
          Dried Fruit for Everyone—From Homes to Kitchens to Shops
        </h1>
        <p className="text-xl text-yellow-800 font-medium max-w-3xl mx-auto">
          Shop individually, order wholesale, or stock your restaurant—with fast delivery and simple payments.
        </p>
      </section>

      {/* Products Section */}
      <section className="py-12 px-6 max-w-7xl mx-auto">
        <h2 className="text-3xl font-semibold text-center mb-8">Our Products</h2>
        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                  isActive
                    ? "bg-yellow-500 text-white shadow"
                    : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
        {/* Grid */}
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <div
              key={product.name}
              onClick={() => setSelectedProduct(product)}
              className="bg-white rounded-2xl shadow hover:shadow-lg cursor-pointer transition transform hover:-translate-y-1"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover rounded-t-2xl"
                loading="lazy"
              />
              <div className="p-4">
                <h3 className="text-lg font-semibold">{product.name}</h3>
                <p className="text-yellow-700 font-bold">${product.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Product Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full shadow-xl">
            <img
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="w-full h-56 object-cover rounded-xl"
            />
            <h3 className="text-2xl font-bold mt-4">{selectedProduct.name}</h3>
            <p className="text-yellow-700 text-lg font-semibold">
              ${selectedProduct.price.toFixed(2)}
            </p>
            <p className="text-gray-600 mt-2">{selectedProduct.description}</p>
            <div className="mt-4 flex items-center">
              <label className="mr-2">Quantity:</label>
              <input
                type="number"
                value={quantity}
                min="1"
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="border p-2 w-20 rounded"
              />
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => addToCart(selectedProduct, quantity)}
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
              >
                Add to Cart
              </button>
              <button
                onClick={() => setSelectedProduct(null)}
                className="px-4 py-2 rounded-lg border"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        onCheckout={checkout}
      />

      {/* Footer */}
      <footer className="bg-yellow-100 text-center py-6 text-sm text-gray-700">
        © {new Date().getFullYear()} Yeshi&apos;s Fruit Craft – It&apos;s Drylicious. All rights reserved.
      </footer>
    </div>
  );
}
