export interface User {
  id: string;
  name: string;
  email: string;
  isAdmin: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  imageUrls: string[];
  stock: number;
  sizes: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size: string;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size: string;
}

export interface Order {
  id: string;
  user: {
    name: string;
    email: string;
  };
  products: OrderItem[];
  total: number;
  shipping: {
    address: string;
    city: string;
    country: string;
    zip: string;
    phone: string;
  };
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface Analytics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalUsers: number;
  totalSubscribers: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  categorySales: Record<string, number>;
}
