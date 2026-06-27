import express from 'express';
import path from 'path';
import fs from 'fs';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { db, User, Product, Order, Subscriber } from './server/db.js';

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'batauli_secret_key_ss25_nepal_streetwear';

// Map product/lookbook asset keys dynamically by reading src/assets/images
function getAssetMapping(): Record<string, string> {
  const mapping: Record<string, string> = {};
  const imagesDir = path.join(process.cwd(), 'src', 'assets', 'images');
  
  if (fs.existsSync(imagesDir)) {
    try {
      const files = fs.readdirSync(imagesDir);
      for (const file of files) {
        // match keys like yellow_tracksuit_1782...
        const match = file.match(/^([a-z_]+)_[0-9]+\.(jpg|jpeg|png)$/i);
        if (match) {
          const key = match[1];
          mapping[key] = `/src/assets/images/${file}`;
        }
      }
    } catch (err) {
      console.error('Error scanning images directory for asset mapping:', err);
    }
  }
  
  // Fallbacks if mapping scan fails or directory doesn't have them yet
  const fallbackKeys = ['yellow_tracksuit', 'shadow_hoodie', 'skeletal_tee', 'red_tee', 'male_portrait', 'flower_dress'];
  for (const k of fallbackKeys) {
    if (!mapping[k]) {
      // Find any file starting with k in the directory
      if (fs.existsSync(imagesDir)) {
        const files = fs.readdirSync(imagesDir);
        const matchedFile = files.find(f => f.startsWith(k));
        if (matchedFile) {
          mapping[k] = `/src/assets/images/${matchedFile}`;
        } else {
          mapping[k] = `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop`; // generic fallback
        }
      } else {
        mapping[k] = `https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop`;
      }
    }
  }
  return mapping;
}

// Map database image names to valid client asset urls
function resolveProductWithImages(product: Product, mapping: Record<string, string>): any {
  const imageUrls = product.images.map(imgKey => {
    return mapping[imgKey] || imgKey;
  });
  return {
    ...product,
    imageUrls
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Serve static assets from the src/assets/images folder
  app.use('/src/assets/images', express.static(path.join(process.cwd(), 'src', 'assets', 'images')));

  // CORS Headers for API calls
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Middleware: Authenticate JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ message: 'Authorization token is required' });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ message: 'Invalid or expired token' });
      }
      req.user = decoded;
      next();
    });
  };

  // Middleware: Require Admin
  const requireAdmin = (req: any, res: any, next: any) => {
    authenticateToken(req, res, () => {
      if (!req.user || !req.user.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }
      next();
    });
  };

  // 1. AUTH ROUTES
  app.post('/api/auth/register', (req, res) => {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
      }

      const existing = db.userFindEmail(email);
      if (existing) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const salt = bcrypt.genSaltSync(10);
      const passwordHash = bcrypt.hashSync(password, salt);

      const newUser = db.userCreate({
        name,
        email,
        passwordHash,
        isAdmin: false
      });

      const token = jwt.sign(
        { id: newUser.id, email: newUser.email, isAdmin: newUser.isAdmin },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.status(201).json({
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          isAdmin: newUser.isAdmin
        }
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Registration failed', error: err.message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
      }

      const user = db.userFindEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const validPassword = bcrypt.compareSync(password, user.passwordHash);
      if (!validPassword) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, isAdmin: user.isAdmin },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          isAdmin: user.isAdmin
        }
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Login failed', error: err.message });
    }
  });

  app.get('/api/auth/profile', authenticateToken, (req: any, res) => {
    try {
      const user = db.userFindId(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json({
        id: user.id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Profile fetch failed', error: err.message });
    }
  });

  // 2. PRODUCT ROUTES
  app.get('/api/products', (req, res) => {
    try {
      const { category, search } = req.query;
      let list = db.productsList();

      if (category && category !== 'All') {
        list = list.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
      }

      if (search) {
        const q = String(search).toLowerCase();
        list = list.filter(p => 
          p.name.toLowerCase().includes(q) || 
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        );
      }

      const mapping = getAssetMapping();
      const resolvedList = list.map(p => resolveProductWithImages(p, mapping));

      res.json(resolvedList);
    } catch (err: any) {
      res.status(500).json({ message: 'Fetch products failed', error: err.message });
    }
  });

  app.get('/api/products/:id', (req, res) => {
    try {
      const p = db.productFindId(req.params.id);
      if (!p) {
        return res.status(404).json({ message: 'Product not found' });
      }
      const mapping = getAssetMapping();
      res.json(resolveProductWithImages(p, mapping));
    } catch (err: any) {
      res.status(500).json({ message: 'Fetch product failed', error: err.message });
    }
  });

  app.post('/api/products', requireAdmin, (req, res) => {
    try {
      const { name, price, category, description, stock, sizes, images } = req.body;
      if (!name || !price || !category || !description) {
        return res.status(400).json({ message: 'Missing required product parameters' });
      }

      const parsedPrice = Number(price);
      const parsedStock = Number(stock || 0);
      const parsedSizes = Array.isArray(sizes) ? sizes : ['S', 'M', 'L', 'XL'];
      const parsedImages = Array.isArray(images) && images.length > 0 ? images : ['yellow_tracksuit'];

      const newProd = db.productCreate({
        name: String(name).toUpperCase(),
        price: parsedPrice,
        category,
        description,
        stock: parsedStock,
        sizes: parsedSizes,
        images: parsedImages
      });

      const mapping = getAssetMapping();
      res.status(201).json(resolveProductWithImages(newProd, mapping));
    } catch (err: any) {
      res.status(500).json({ message: 'Product creation failed', error: err.message });
    }
  });

  app.put('/api/products/:id', requireAdmin, (req, res) => {
    try {
      const updates = req.body;
      if (updates.price) updates.price = Number(updates.price);
      if (updates.stock) updates.stock = Number(updates.stock);

      const updated = db.productUpdate(req.params.id, updates);
      if (!updated) {
        return res.status(404).json({ message: 'Product not found' });
      }
      const mapping = getAssetMapping();
      res.json(resolveProductWithImages(updated, mapping));
    } catch (err: any) {
      res.status(500).json({ message: 'Product update failed', error: err.message });
    }
  });

  app.delete('/api/products/:id', requireAdmin, (req, res) => {
    try {
      const deleted = db.productDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Product not found' });
      }
      res.json({ message: 'Product deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ message: 'Product deletion failed', error: err.message });
    }
  });

  // 3. NEWSLETTER ROUTES
  app.post('/api/newsletter/subscribe', (req, res) => {
    try {
      const { email } = req.body;
      if (!email || !email.includes('@')) {
        return res.status(400).json({ message: 'Valid email is required' });
      }

      db.subscriberAdd(email);
      res.status(201).json({ message: 'Thank you for joining our journey.' });
    } catch (err: any) {
      res.status(500).json({ message: 'Subscription failed', error: err.message });
    }
  });

  app.get('/api/newsletter/subscribers', requireAdmin, (req, res) => {
    try {
      res.json(db.subscribersList());
    } catch (err: any) {
      res.status(500).json({ message: 'Fetch subscribers failed', error: err.message });
    }
  });

  // 4. ORDER ROUTES
  app.post('/api/orders', (req, res) => {
    try {
      const { name, email, phone, address, city, country, zip, cartItems, total } = req.body;
      if (!email || !address || !cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
        return res.status(400).json({ message: 'Missing order details or empty cart' });
      }

      // Check stock
      for (const item of cartItems) {
        const prod = db.productFindId(item.productId);
        if (!prod) {
          return res.status(400).json({ message: `Product ${item.name} is not available` });
        }
        if (prod.stock < item.quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${prod.name}. Available: ${prod.stock}` });
        }
      }

      const newOrder = db.orderCreate({
        user: { name: name || 'Guest Client', email },
        products: cartItems,
        total: Number(total),
        shipping: { address, city, country, zip: zip || '', phone }
      });

      res.status(201).json({
        message: 'Order placed successfully. Thank you for your support.',
        order: newOrder
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Failed to create order', error: err.message });
    }
  });

  app.get('/api/orders', authenticateToken, (req: any, res) => {
    try {
      if (req.user.isAdmin) {
        return res.json(db.ordersList());
      } else {
        return res.json(db.ordersForUser(req.user.email));
      }
    } catch (err: any) {
      res.status(500).json({ message: 'Fetch orders failed', error: err.message });
    }
  });

  app.put('/api/orders/:id/status', requireAdmin, (req, res) => {
    try {
      const { status } = req.body;
      if (!status || !['pending', 'processing', 'shipped', 'delivered'].includes(status)) {
        return res.status(400).json({ message: 'Invalid order status value' });
      }

      const updated = db.orderUpdateStatus(req.params.id, status);
      if (!updated) {
        return res.status(404).json({ message: 'Order not found' });
      }
      res.json(updated);
    } catch (err: any) {
      res.status(500).json({ message: 'Order status update failed', error: err.message });
    }
  });

  app.delete('/api/orders/:id', requireAdmin, (req, res) => {
    try {
      const deleted = db.orderDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Order not found' });
      }
      res.json({ message: 'Order deleted successfully' });
    } catch (err: any) {
      res.status(500).json({ message: 'Order deletion failed', error: err.message });
    }
  });

  // 5. ADMIN ANALYTICS
  app.get('/api/admin/analytics', requireAdmin, (req, res) => {
    try {
      const orders = db.ordersList();
      const products = db.productsList();
      const users = db.usersList();
      const subs = db.subscribersList();

      const totalRevenue = orders
        .filter(o => o.status !== 'pending') // finished or processing revenue
        .reduce((sum, o) => sum + o.total, 0);

      const totalPendingRevenue = orders
        .filter(o => o.status === 'pending')
        .reduce((sum, o) => sum + o.total, 0);

      // Category breakdown
      const categorySales: Record<string, number> = {};
      for (const ord of orders) {
        for (const item of ord.products) {
          const prod = products.find(p => p.id === item.productId);
          const cat = prod ? prod.category : 'General';
          categorySales[cat] = (categorySales[cat] || 0) + (item.price * item.quantity);
        }
      }

      res.json({
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: products.length,
        totalUsers: users.length,
        totalSubscribers: subs.length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        processingOrders: orders.filter(o => o.status === 'processing').length,
        shippedOrders: orders.filter(o => o.status === 'shipped').length,
        deliveredOrders: orders.filter(o => o.status === 'delivered').length,
        categorySales
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Analytics calculation failed', error: err.message });
    }
  });

  // Dynamic asset resolution endpoint for lookbook & generated assets (fallback or direct)
  app.get('/api/assets/lookbook', (req, res) => {
    try {
      const mapping = getAssetMapping();
      res.json({
        yellow_tracksuit: mapping.yellow_tracksuit,
        shadow_hoodie: mapping.shadow_hoodie,
        skeletal_tee: mapping.skeletal_tee,
        red_tee: mapping.red_tee,
        male_portrait: mapping.male_portrait,
        flower_dress: mapping.flower_dress
      });
    } catch (err: any) {
      res.status(500).json({ message: 'Failed to retrieve asset mapping', error: err.message });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BATAULI server running at http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start BATAULI Express server:', err);
});
