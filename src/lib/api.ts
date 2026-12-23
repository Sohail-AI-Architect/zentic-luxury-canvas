import type { ApiProduct } from "@/lib/products";

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type User = {
  id: number;
  full_name: string;
  email: string;
  created_at: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export type SignupInput = {
  full_name: string;
  email: string;
  password: string;
};

export type SigninInput = {
  email: string;
  password: string;
};

export type NewsletterResponse = {
  id: number;
  email: string;
  status: "subscribed" | "already_subscribed";
};

export type InquiryInput = {
  name: string;
  email: string;
  message: string;
};

export type InquiryResponse = {
  id: number;
  user_id: number | null;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
};

export type OrderInput = {
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: { product_id: number; quantity: number }[];
};

export type OrderItemResponse = {
  product_id: number;
  name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
};

export type OrderResponse = {
  id: number;
  user_id: number | null;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  items: OrderItemResponse[];
  total: number;
  status: string;
  created_at: string;
};

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  token?: string | null;
};

function extractDetail(payload: unknown, fallback: string): string {
  if (typeof payload !== "object" || payload === null || !("detail" in payload)) {
    return fallback;
  }
  const detail = (payload as { detail?: unknown }).detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const first = detail[0] as { msg?: unknown };
    if (typeof first?.msg === "string") {
      return first.msg;
    }
  }
  return fallback;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw new ApiError(
      0,
      "We could not reach the Zyentic atelier. Please check your connection and try again.",
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const fallback =
      response.status >= 500
        ? "The atelier is temporarily unavailable. Please try again shortly."
        : "Something went wrong. Please try again.";
    throw new ApiError(response.status, extractDetail(payload, fallback));
  }

  return payload as T;
}

export const api = {
  signup(input: SignupInput): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/signup", { method: "POST", body: input });
  },
  signin(input: SigninInput): Promise<AuthResponse> {
    return request<AuthResponse>("/api/auth/signin", { method: "POST", body: input });
  },
  me(token: string): Promise<User> {
    return request<User>("/api/auth/me", { token });
  },
  getProducts(): Promise<ApiProduct[]> {
    return request<ApiProduct[]>("/api/products");
  },
  subscribeNewsletter(email: string, token?: string | null): Promise<NewsletterResponse> {
    return request<NewsletterResponse>("/api/newsletter", {
      method: "POST",
      body: { email },
      token,
    });
  },
  createInquiry(input: InquiryInput, token?: string | null): Promise<InquiryResponse> {
    return request<InquiryResponse>("/api/inquiries", {
      method: "POST",
      body: input,
      token,
    });
  },
  createOrder(input: OrderInput, token?: string | null): Promise<OrderResponse> {
    return request<OrderResponse>("/api/orders", {
      method: "POST",
      body: input,
      token,
    });
  },
};
