import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { X } from "react-feather";

import { CartContext, UserContext } from "@/App";
import api from "../api";
import Button from "./Button";
import PayPalCheckout from "./PayPalCheckout";

const paypalClientId = import.meta.env.VITE_PAYPAL_CLIENT_ID;
const hasValidPayPal =
  Boolean(paypalClientId) && !paypalClientId.startsWith("dien_");

export default function CheckoutForm({ onCancel, onSuccess }) {
  const { cart } = useContext(CartContext);
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.address || "");
  const [loading, setLoading] = useState(false);

  const handleConfirmOrder = async () => {
    if (!address.trim()) {
      alert("Vui lòng nhập địa chỉ giao hàng!");
      return;
    }
    setLoading(true);
    try {
      const resp = await api.createOrder(
        cart.products,
        cart.total,
        address.trim()
      );
      if (resp.status === "ok" && resp.orderID) {
        if (onSuccess) await onSuccess();
        if (onCancel) onCancel();
        navigate(`/payment-success/${resp.orderID}`);
      } else {
        alert(resp.message || "Không thể tạo đơn hàng, vui lòng thử lại.");
      }
    } catch (err) {
      console.error("Lỗi tạo đơn hàng:", err);
      alert("Có lỗi kết nối máy chủ khi đặt hàng.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="mb-4">
        <div className="flex justify-between text-lg mt-2">
          <h4 className="text-lg mb-2 font-medium">Final Order</h4>
          <span className="font-bold text-xl">${cart.total}</span>
        </div>
        <ul className="space-y-1 max-h-40 overflow-y-auto">
          {cart.products.map((product) => (
            <CheckoutItem
              key={product.id}
              title={product.title}
              price={product.price}
              quantity={product.quantity}
            />
          ))}
        </ul>
      </section>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Địa chỉ nhận hàng
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Ví dụ: 280 An Dương Vương, Q.5, TP.HCM"
          className="w-full p-2 rounded border border-gray-300 bg-white text-gray-900 focus:outline-none"
        />
      </div>

      <Button
        className="w-full !py-3 !text-base"
        onClick={handleConfirmOrder}
        disabled={loading}
      >
        {loading ? "Đang xử lý đơn hàng..." : "Xác nhận đặt hàng"}
      </Button>

      {hasValidPayPal && (
        <div className="mt-4">
          <PayPalScriptProvider
            options={{
              clientId: paypalClientId,
              currency: "USD",
              intent: "capture",
            }}
          >
            <PayPalCheckout onSuccess={onSuccess} />
          </PayPalScriptProvider>
        </div>
      )}

      <Button className="w-full mt-3" secondary onClick={onCancel}>
        Cancel
      </Button>
    </div>
  );
}

function CheckoutItem({ title, price, quantity }) {
  return (
    <li className="flex justify-between">
      <p>{title}</p>
      <div className="flex justify-between items-center">
        {quantity > 1 && (
          <span className="inline-flex items-center text-gray-400 mr-5">
            <X className="" />
            {quantity}
          </span>
        )}
        <span className="text-lg font-light">${quantity * price}</span>
      </div>
    </li>
  );
}
