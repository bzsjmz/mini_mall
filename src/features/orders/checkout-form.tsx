"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { checkoutAction, type CheckoutState } from "./actions";

const initialState: CheckoutState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="w-full rounded-full bg-zinc-950 px-5 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
    >
      {pending ? "正在创建订单..." : "提交订单"}
    </button>
  );
}

export function CheckoutForm() {
  const [state, action] = useActionState(checkoutAction, initialState);
  const fields = [
    { name: "shippingName", label: "收货人", placeholder: "请输入收货人姓名" },
    { name: "shippingPhone", label: "手机号", placeholder: "请输入 11 位手机号" },
    { name: "shippingAddress", label: "收货地址", placeholder: "请输入详细收货地址" },
  ] as const;

  return (
    <form action={action} className="space-y-5">
      {fields.map((field) => (
        <label key={field.name} className="block">
          <span className="text-sm font-medium text-zinc-700">{field.label}</span>
          <input
            name={field.name}
            placeholder={field.placeholder}
            className="mt-2 w-full rounded-2xl border border-zinc-300 px-4 py-3 outline-none focus:border-zinc-950"
          />
          {state.fieldErrors?.[field.name]?.[0] && (
            <p className="mt-1 text-sm text-red-600">{state.fieldErrors[field.name]?.[0]}</p>
          )}
        </label>
      ))}
      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
