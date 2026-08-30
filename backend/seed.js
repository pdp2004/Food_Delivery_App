import mongoose from 'mongoose';
import dotenv from 'dotenv';
import foodModel from './models/foodModel.js';
import Order from './models/Order.js';
import User from './models/User.js';
import Restaurant from './models/Restaurant.js';
import Category from './models/Category.js';

dotenv.config();

const sampleFoods = [
  {
    name: 'Margherita Pizza',
    description: 'Classic pizza with fresh mozzarella, tomatoes, and basil leaf.',
    price: 12.99,
    image: 'margherita_pizza.png',
    category: 'Pasta',
    restaurantName: 'Pizza Paradise',
    ownerName: 'Pizza Chef',
    inStock: true,
    rating: 4.8,
    prepTime: '20-30 min'
  },
  {
    name: 'Pepperoni Supreme Pizza',
    description: 'Loaded with crispy pepperoni, mozzarella, and savory tomato sauce.',
    price: 14.99,
    image: 'margherita_pizza.png',
    category: 'Pasta',
    restaurantName: 'Pizza Paradise',
    ownerName: 'Pizza Chef',
    inStock: true,
    rating: 4.9,
    prepTime: '20-30 min'
  },
  {
    name: 'Greek Garden Salad',
    description: 'Crispy lettuce, feta cheese, kalamata olives, and olive oil vinaigrette.',
    price: 8.99,
    image: 'truffle_fries.png',
    category: 'Salad',
    restaurantName: 'Green Eats',
    ownerName: 'Salad Chef',
    inStock: true,
    rating: 4.6,
    prepTime: '10-15 min'
  },
  {
    name: 'Avocado Veggie Roll',
    description: 'Fresh avocado, cucumber, and carrot wrapped in seasoned rice.',
    price: 9.99,
    image: 'sushi_platter.png',
    category: 'Rolls',
    restaurantName: 'Sushi Master',
    ownerName: 'Sushi Master',
    inStock: true,
    rating: 4.7,
    prepTime: '15-20 min'
  },
  {
    name: 'California Crab Roll',
    description: 'Crab meat, avocado, and sesame seeds with spicy mayonnaise.',
    price: 11.99,
    image: 'sushi_platter.png',
    category: 'Rolls',
    restaurantName: 'Sushi Master',
    ownerName: 'Sushi Master',
    inStock: true,
    rating: 4.8,
    prepTime: '15-20 min'
  },
  {
    name: 'Classic Club Sandwich',
    description: 'Triple-decker toasted sandwich with turkey, bacon, lettuce, and tomato.',
    price: 10.49,
    image: 'cheeseburger.png',
    category: 'Sandwich',
    restaurantName: 'Deli Delight',
    ownerName: 'Deli Manager',
    inStock: true,
    rating: 4.5,
    prepTime: '10-15 min'
  },
  {
    name: 'Creamy Alfredo Pasta',
    description: 'Penne pasta tossed in rich garlic parmesan cream sauce.',
    price: 13.49,
    image: 'spaghetti_carbonara.png',
    category: 'Pasta',
    restaurantName: 'Italiano Kitchen',
    ownerName: 'Chef Marco',
    inStock: true,
    rating: 4.7,
    prepTime: '15-25 min'
  },
  {
    name: 'Spicy Hakka Noodles',
    description: 'Stir-fried wok noodles with crunchy vegetables and chili garlic sauce.',
    price: 11.29,
    image: 'miso_soup.png',
    category: 'Noodles',
    restaurantName: 'Wok Express',
    ownerName: 'Wok Master',
    inStock: true,
    rating: 4.6,
    prepTime: '12-18 min'
  },
  {
    name: 'Rich Chocolate Fudge Cake',
    description: 'Decadent multi-layered chocolate cake with dark chocolate glaze.',
    price: 6.99,
    image: 'cheeseburger.png',
    category: 'Cake',
    restaurantName: 'Sweet Bakery',
    ownerName: 'Baker Lucy',
    inStock: true,
    rating: 4.9,
    prepTime: '5-10 min'
  },
  {
    name: 'Tiramisu Dessert Cup',
    description: 'Italian espresso-soaked ladyfingers with fluffy mascarpone cream.',
    price: 7.49,
    image: 'cheeseburger.png',
    category: 'Deserts',
    restaurantName: 'Sweet Bakery',
    ownerName: 'Baker Lucy',
    inStock: true,
    rating: 4.8,
    prepTime: '5-10 min'
  },
  {
    name: 'Paneer Butter Masala',
    description: 'Cottage cheese cubes simmered in creamy tomato cashewnut butter gravy.',
    price: 12.49,
    image: 'garlic_bread.png',
    category: 'Pure Veg',
    restaurantName: 'Veggie Paradise',
    ownerName: 'Chef Rahul',
    inStock: true,
    rating: 4.9,
    prepTime: '20-25 min'
  }
];

const sampleRestaurants = [
  { name: 'Pizza Paradise', cuisine: 'Italian • Pizza', deliveryTime: '20-30 min', image: 'pizza_paradise.png', tags: ['Pizza', 'Italian'], rating: 4.8, isApproved: true },
  { name: 'Green Eats', cuisine: 'Healthy • Salads', deliveryTime: '10-15 min', image: 'mediterranean_grill.png', tags: ['Salad', 'Healthy'], rating: 4.6, isApproved: true },
  { name: 'Sushi Master', cuisine: 'Japanese • Sushi', deliveryTime: '15-20 min', image: 'sushi_master.png', tags: ['Rolls', 'Japanese'], rating: 4.8, isApproved: true },
  { name: 'Deli Delight', cuisine: 'American • Sandwiches', deliveryTime: '10-15 min', image: 'burger_house.png', tags: ['Sandwich', 'Deli'], rating: 4.5, isApproved: true },
  { name: 'Italiano Kitchen', cuisine: 'Italian • Pasta', deliveryTime: '15-25 min', image: 'pizza_paradise.png', tags: ['Pasta', 'Italian'], rating: 4.7, isApproved: true },
  { name: 'Wok Express', cuisine: 'Asian • Noodles', deliveryTime: '12-18 min', image: 'thai_spice.png', tags: ['Noodles', 'Asian'], rating: 4.6, isApproved: true },
  { name: 'Sweet Bakery', cuisine: 'Desserts • Bakery', deliveryTime: '5-10 min', image: 'burger_house.png', tags: ['Cake', 'Desserts'], rating: 4.9, isApproved: true },
  { name: 'Veggie Paradise', cuisine: 'Indian • Pure Veg', deliveryTime: '20-25 min', image: 'taco_fiesta.png', tags: ['Pure Veg', 'Indian'], rating: 4.9, isApproved: true }
];

const sampleCategories = [
  { name: 'Salad', image: 'truffle_fries.png' },
  { name: 'Rolls', image: 'sushi_platter.png' },
  { name: 'Deserts', image: 'cheeseburger.png' },
  { name: 'Sandwich', image: 'cheeseburger.png' },
  { name: 'Cake', image: 'cheeseburger.png' },
  { name: 'Pure Veg', image: 'garlic_bread.png' },
  { name: 'Pasta', image: 'spaghetti_carbonara.png' },
  { name: 'Noodles', image: 'miso_soup.png' }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fooddash';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding...');

    // Clear existing collections
    await foodModel.deleteMany();
    await Order.deleteMany();
    await Restaurant.deleteMany();
    await Category.deleteMany();
    console.log('Cleared existing Food, Order, Restaurant, and Category items.');

    // Insert sample foods, restaurants, and categories
    await foodModel.insertMany(sampleFoods);
    await Restaurant.insertMany(sampleRestaurants);
    await Category.insertMany(sampleCategories);
    console.log('Seeded foods, restaurants, and categories with real images successfully!');

    // Ensure default admin user exists
    const adminExists = await User.findOne({ email: 'admin@fooddash.com' });
    if (!adminExists) {
      const adminUser = new User({
        name: 'System Admin',
        email: 'admin@fooddash.com',
        password: 'admin123',
        role: 'Admin',
      });
      await adminUser.save();
      console.log('Created default admin account: admin@fooddash.com / admin123');
    }

    mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (err) {
    console.error('Error during seeding:', err);
    process.exit(1);
  }
};

seedDB();
