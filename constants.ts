
import { MenuItem } from './types';

export const MENU_ITEMS: MenuItem[] = [
  { id: 'b1', name: 'Classic Burger', price: 20, category: 'Burgers', options: ['Beef', 'Chicken'] },
  { id: 'b2', name: 'Triple Smash Burger', price: 23, category: 'Burgers', options: ['Beef', 'Chicken'] },
  { id: 'b3', name: 'Double Smash Burger', price: 15, category: 'Burgers', options: ['Beef', 'Chicken'] },
  { id: 'b4', name: 'Smash Burger', price: 8, category: 'Burgers', options: ['Beef', 'Chicken'] },
  { id: 'b5', name: 'Veggie Burger', price: 20, category: 'Burgers' },
  { id: 's1', name: 'Add Fries', price: 5, category: 'Sides' },
  { id: 'bo1', name: 'Taco Bowl', price: 15, category: 'Bowls', options: ['Beef', 'Chicken', 'Veg'] },
  { id: 'bo2', name: 'Mediterranean Bowl', price: 15, category: 'Bowls', options: ['Beef', 'Chicken', 'Veg'] },
  { id: 'd1', name: 'Cake of the Day', price: 7, category: 'Desserts' },
  { id: 'dr1', name: 'Iced Tea', price: 5, category: 'Drinks' },
  { id: 'dr2', name: 'Soda', price: 3, category: 'Drinks' },
  { id: 'dr3', name: 'Water', price: 2, category: 'Drinks' },
];

export const BUSINESS_INFO = {
  name: 'Black Rabbit',
  address: '19 Citron Street, Cohune Walk, Belmopan, Belize',
  phone: '+501-609-0112',
  whatsapp: '5016090112',
  logo: 'https://i.imgur.com/YIvV9an.jpeg'
};

export const SOCIAL_LINKS = [
  { name: 'Instagram', url: 'https://www.instagram.com/blackrabbitbz/', icon: 'Instagram' },
  { name: 'TikTok', url: 'https://www.tiktok.com/@blackrabbitcatering', icon: 'Music2' },
  { name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61581500172574', icon: 'Facebook' },
  { name: 'Catalog', url: 'https://wa.me/c/201348821848296', icon: 'ShoppingBag' },
];
