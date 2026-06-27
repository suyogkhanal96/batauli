import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), '.data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Types definitions
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  isAdmin: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  images: string[];
  stock: number;
  sizes: string[];
  createdAt: string;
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

// Lowdb style local database helper
class LocalDB {
  private data: {
    users: User[];
    products: Product[];
    orders: Order[];
    subscribers: Subscriber[];
  } = { users: [], products: [], orders: [], subscribers: [] };

  constructor() {
    this.load();
    this.seed();
  }

  private load() {
    if (fs.existsSync(DB_FILE)) {
      try {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(raw);
      } catch (err) {
        console.error('Error reading local JSON db, resetting:', err);
        this.save();
      }
    } else {
      this.save();
    }
  }

  public save() {
    fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
  }

  private seed() {
    let modified = false;

    // Seed default admin
    if (this.data.users.length === 0) {
      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync('admin123', salt);
      this.data.users.push({
        id: 'admin-user-id',
        name: 'Batauli Admin',
        email: 'admin@batauli.com',
        passwordHash,
        isAdmin: true,
        createdAt: new Date().toISOString(),
      });
      console.log('Seeded admin account (admin@batauli.com / admin123)');
      modified = true;
    }

    // Seed BATAULI products
    if (this.data.products.length === 0) {
      const defaultProducts: Product[] = [
        {
          id: 'prod-1',
          name: 'SHADOW HOODIE',
          price: 4500,
          category: 'Hoodies',
          description: 'Oversized heavy-weight premium organic cotton hoodie. Designed with an elegant dropped shoulder block, wide sleeves, deep double-lined hood, and high-density water-based culture graphics on the front.',
          images: ['shadow_hoodie'], // Will resolve dynamically to the generated asset path on front-end
          stock: 25,
          sizes: ['S', 'M', 'L', 'XL'],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'prod-2',
          name: 'ROOTS TEE',
          price: 2200,
          category: 'Tees',
          description: 'Premium heavyweight cotton mock neck tee in an eye-catching luxury bright yellow. Styled in a relaxed vintage cut, with structural rib collar and understated chest typography celebrating our culture.',
          images: ['yellow_tracksuit'],
          stock: 30,
          sizes: ['S', 'M', 'L', 'XL'],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'prod-3',
          name: 'CARGO WEST',
          price: 5800,
          category: 'Cargos',
          description: 'Technical streetwear utility cargos featuring structural knee panels, multiple multi-pocket modules, heavy metal-tipped drawstrings, and a modern relaxed tapered fit.',
          images: ['skeletal_tee'],
          stock: 15,
          sizes: ['30', '32', '34', '36'],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'prod-4',
          name: 'DUSK PULLOVER',
          price: 4900,
          category: 'Hoodies',
          description: 'Minimalist earth-toned performance pullover. Heavy structural fleece blend, refined collar details, drop-shoulder contour, designed specifically for clean layering.',
          images: ['yellow_tracksuit'],
          stock: 20,
          sizes: ['S', 'M', 'L', 'XL'],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'prod-5',
          name: 'ONYX CREW',
          price: 3600,
          category: 'Tees',
          description: 'Premium red graphic crew tee in a heavy luxury custom knit. Detailed with vintage shoulder stitch lines, bold lookbook graphics, and custom neck branding.',
          images: ['red_tee'],
          stock: 40,
          sizes: ['S', 'M', 'L', 'XL'],
          createdAt: new Date().toISOString(),
        },
        {
          id: 'prod-6',
          name: 'TERRAIN JACKET',
          price: 7200,
          category: 'Accessories',
          description: 'Durable high-performance shell jacket in luxury yellow. Water-resistant structural layout, custom magnetic pocket enclosures, and adjustable athletic toggle systems.',
          images: ['yellow_tracksuit'],
          stock: 12,
          sizes: ['S', 'M', 'L', 'XL'],
          createdAt: new Date().toISOString(),
        }
      ];

      this.data.products = defaultProducts;
      console.log('Seeded 6 BATAULI products successfully');
      modified = true;
    }

    if (modified) {
      this.save();
    }
  }

  // Users APIs
  usersList() { return this.data.users; }
  userFindEmail(email: string) { return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase()); }
  userFindId(id: string) { return this.data.users.find(u => u.id === id); }
  userCreate(user: Omit<User, 'id' | 'createdAt'>) {
    const newUser: User = {
      ...user,
      id: 'usr-' + crypto.randomBytes(4).toString('hex'),
      createdAt: new Date().toISOString()
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }
  userUpdate(id: string, updates: Partial<Omit<User, 'id' | 'createdAt' | 'passwordHash'>>) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    this.data.users[idx] = { ...this.data.users[idx], ...updates };
    this.save();
    return this.data.users[idx];
  }

  // Products APIs
  productsList() { return this.data.products; }
  productFindId(id: string) { return this.data.products.find(p => p.id === id); }
  productCreate(prod: Omit<Product, 'id' | 'createdAt'>) {
    const newProd: Product = {
      ...prod,
      id: 'prod-' + crypto.randomBytes(4).toString('hex'),
      createdAt: new Date().toISOString()
    };
    this.data.products.push(newProd);
    this.save();
    return newProd;
  }
  productUpdate(id: string, updates: Partial<Omit<Product, 'id' | 'createdAt'>>) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    this.data.products[idx] = { ...this.data.products[idx], ...updates };
    this.save();
    return this.data.products[idx];
  }
  productDelete(id: string) {
    const idx = this.data.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    this.data.products.splice(idx, 1);
    this.save();
    return true;
  }

  // Orders APIs
  ordersList() { return this.data.orders; }
  orderFindId(id: string) { return this.data.orders.find(o => o.id === id); }
  ordersForUser(email: string) { return this.data.orders.filter(o => o.user.email.toLowerCase() === email.toLowerCase()); }
  orderCreate(order: Omit<Order, 'id' | 'createdAt' | 'status'>) {
    const newOrder: Order = {
      ...order,
      id: 'ord-' + crypto.randomBytes(4).toString('hex'),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.data.orders.push(newOrder);

    // Adjust stock
    for (const item of order.products) {
      const p = this.productFindId(item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
      }
    }
    this.save();
    return newOrder;
  }
  orderUpdateStatus(id: string, status: Order['status']) {
    const idx = this.data.orders.findIndex(o => o.id === id);
    if (idx === -1) return null;
    this.data.orders[idx].status = status;
    this.save();
    return this.data.orders[idx];
  }
  orderDelete(id: string) {
    const idx = this.data.orders.findIndex(o => o.id === id);
    if (idx === -1) return false;
    this.data.orders.splice(idx, 1);
    this.save();
    return true;
  }

  // Subscribers APIs
  subscribersList() { return this.data.subscribers; }
  subscriberAdd(email: string) {
    const norm = email.trim().toLowerCase();
    if (this.data.subscribers.some(s => s.email === norm)) {
      return this.data.subscribers.find(s => s.email === norm)!;
    }
    const newSub: Subscriber = {
      id: 'sub-' + crypto.randomBytes(4).toString('hex'),
      email: norm,
      subscribedAt: new Date().toISOString()
    };
    this.data.subscribers.push(newSub);
    this.save();
    return newSub;
  }
}

export const db = new LocalDB();
