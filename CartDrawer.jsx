import React from "react";

export default function CartDrawer({ open, onClose, cart, setCart, onCheckout }) {
  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const updateQty = (name, qty) => {
    setCart(prev => prev.map(i => i.name === name ? { ...i, quantity: Math.max(1, qty) } : i));
  };

  const removeItem = (name) => {
    setCart(prev => prev.filter(i => i.name != name));
  };

  return (
    <div className={`fixed inset-y-0 right-0 w-96 max-w-full bg-white shadow-2xl transform transition-transform duration-300 z-50
      ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-xl font-semibold">Your Cart</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-700">✕</button>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto" style={{ maxHeight: "calc(100% - 160px)" }}>
        {cart.length === 0 ? (
          <p className="text-gray-600">Your cart is empty.</p>
        ) : (
          cart.map((item) => (
            <div key={item.name} className="flex gap-3 items-center border rounded-lg p-2">
              <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
              <div className="flex-1">
                <div className="flex justify-between">
                  <h3 className="font-medium">{item.name}</h3>
                  <button onClick={() => removeItem(item.name)} className="text-xs text-gray-400 hover:text-red-500">Remove</button>
                </div>
                <p className="text-sm text-gray-500">${item.price.toFixed(2)}</p>
                <div className="flex items-center gap-2 mt-2">
                  <label className="text-sm">Qty</label>
                  <input type="number" min="1" value={item.quantity}
                    onChange={(e) => updateQty(item.name, Number(e.target.value))}
                    className="border rounded px-2 py-1 w-20" />
                  <span className="ml-auto font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {cart.length > 0 && (
        <div className="p-4 border-t">
          <div className="flex justify-between mb-3">
            <span className="font-medium">Subtotal</span>
            <span className="font-bold">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={onCheckout}
            className="w-full bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg font-medium"
          >
            Checkout
          </button>
        </div>
      )}
    </div>
  );
}
