import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Minus, Plus, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import Drawer from "@/components/Drawer";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { ApiError, api, type OrderResponse } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { EMAIL_PATTERN } from "@/lib/validation";

type Step = "bag" | "checkout" | "confirmed";

type FieldErrors = {
  name?: string;
  email?: string;
  address?: string;
};

const inputClass =
  "w-full border border-foreground bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground";

export default function CartDrawer() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();
  const { user, token } = useAuth();

  const [step, setStep] = useState<Step>("bag");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderResponse | null>(null);

  useEffect(() => {
    if (!cartOpen) return;
    if (user) {
      setName((previous) => previous || user.full_name);
      setEmail((previous) => previous || user.email);
    }
  }, [cartOpen, user]);

  const handleClose = () => {
    setCartOpen(false);
    setFormError(null);
    setFieldErrors({});
    if (step === "confirmed") {
      setStep("bag");
      setOrder(null);
    }
  };

  const validateCheckout = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (name.trim().length < 2) {
      errors.name = "Please enter the recipient's full name.";
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
    if (address.trim().length < 8) {
      errors.address = "Please enter a complete shipping address.";
    }
    return errors;
  };

  const handlePlaceOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors = validateCheckout();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0 || cartItems.length === 0) return;

    setSubmitting(true);
    setFormError(null);
    try {
      const result = await api.createOrder(
        {
          customer_name: name.trim(),
          customer_email: email.trim(),
          shipping_address: address.trim(),
          items: cartItems.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity,
          })),
        },
        token,
      );
      clearCart();
      setOrder(result);
      setStep("confirmed");
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : "We could not place your order. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer open={cartOpen} onClose={handleClose} title="Your Bag">
      {step === "bag" && (
        <div className="flex min-h-full flex-col">
          {cartItems.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
              <p className="font-serif text-2xl italic">Your bag is quiet for now.</p>
              <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                Discover considered pieces from the new season and add your favourites.
              </p>
              <button type="button" className="btn-outline-ink mt-8" onClick={handleClose}>
                Continue exploring
              </button>
            </div>
          ) : (
            <>
              <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                {cartCount} {cartCount === 1 ? "piece" : "pieces"} selected
              </p>
              <ul className="divide-y divide-foreground/20 border-y border-foreground/20">
                {cartItems.map((item) => (
                  <li key={item.product.id} className="flex gap-4 py-4">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      width={80}
                      height={100}
                      loading="lazy"
                      className="h-24 w-20 shrink-0 border border-foreground object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                            {item.product.category}
                          </p>
                          <h3 className="mt-1 truncate text-sm font-semibold">
                            {item.product.name}
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {formatPrice(item.product.price)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.product.name} from bag`}
                          onClick={() => removeFromCart(item.product.id)}
                          className="p-1 text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center border border-foreground">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.product.name}`}
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                            className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-foreground hover:text-background"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            className="w-8 text-center text-xs tabular-nums"
                            aria-label={`Quantity of ${item.product.name}`}
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.product.name}`}
                            disabled={item.quantity >= 99}
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center transition-colors hover:bg-foreground hover:text-background disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm tabular-nums">{formatPrice(item.lineTotal)}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-3 border-t border-foreground pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="uppercase tracking-[0.2em]">Subtotal</span>
                  <span className="text-base tabular-nums">{formatPrice(cartTotal)}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Complimentary global shipping on orders over $250. Taxes and duties are calculated
                  at dispatch.
                </p>
                <button
                  type="button"
                  className="btn-fill-ink w-full"
                  onClick={() => {
                    setFormError(null);
                    setStep("checkout");
                  }}
                >
                  Proceed to checkout <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {user ? (
                  <p className="text-center text-xs text-muted-foreground">
                    Signed in as {user.email}
                  </p>
                ) : (
                  <p className="text-center text-xs text-muted-foreground">
                    <Link
                      to="/signin"
                      onClick={handleClose}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      Sign in
                    </Link>{" "}
                    to keep this order in your account.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {step === "checkout" && (
        <form onSubmit={handlePlaceOrder} className="space-y-5" noValidate>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setStep("bag");
            }}
            className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to bag
          </button>

          <div className="border border-foreground p-4">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
              Order summary
            </p>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span>
                {cartCount} {cartCount === 1 ? "piece" : "pieces"}
              </span>
              <span className="font-medium tabular-nums">{formatPrice(cartTotal)}</span>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </div>
          )}

          <div>
            <label
              htmlFor="checkout-name"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Full name
            </label>
            <input
              id="checkout-name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "checkout-name-error" : undefined}
              className={inputClass}
              placeholder="Amina Noor"
            />
            {fieldErrors.name && (
              <p id="checkout-name-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-email"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Email address
            </label>
            <input
              id="checkout-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "checkout-email-error" : undefined}
              className={inputClass}
              placeholder="you@example.com"
            />
            {fieldErrors.email && (
              <p id="checkout-email-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-address"
              className="mb-2 block text-[10px] uppercase tracking-[0.25em]"
            >
              Shipping address
            </label>
            <textarea
              id="checkout-address"
              name="address"
              autoComplete="street-address"
              rows={3}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={fieldErrors.address ? "checkout-address-error" : undefined}
              className={`${inputClass} resize-none`}
              placeholder="Street, city, postal code, country"
            />
            {fieldErrors.address && (
              <p id="checkout-address-error" className="mt-1.5 text-xs text-destructive">
                {fieldErrors.address}
              </p>
            )}
          </div>

          <button type="submit" className="btn-fill-ink w-full" disabled={submitting}>
            {submitting ? "Placing order…" : `Place order — ${formatPrice(cartTotal)}`}
          </button>
          <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
            {user
              ? "This order will be linked to your Zyentic account."
              : "Checking out as a guest. Sign in to link orders to your account."}
          </p>
        </form>
      )}

      {step === "confirmed" && order && (
        <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-foreground">
            <Check className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <p className="mt-6 text-[10px] uppercase tracking-[0.35em] text-muted-foreground">
            Order confirmed
          </p>
          <h3 className="mt-3 font-serif text-3xl italic">
            Thank you, {order.customer_name.split(" ")[0]}.
          </h3>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Order #{order.id} has been reserved for {formatPrice(order.total)}. Our atelier will
            prepare it for dispatch.
          </p>
          <button type="button" className="btn-fill-ink mt-8" onClick={handleClose}>
            Continue exploring
          </button>
        </div>
      )}
    </Drawer>
  );
}
