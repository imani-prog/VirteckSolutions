// Placeholder catalog — swap in real stock/pricing once the backend is connected.
import applePencilImage from '../assets/Apple Pencil (USB-C).png'
import camon30ProImage from '../assets/Camon 30 Pro.png'
import galaxyA55Image from '../assets/Galaxy A55 5G.png'
import hpEliteBookImage from '../assets/HP EliteBook 840 G6.png'
import iPhone13Image from '../assets/iPhone 13.png'
import macBookAirImage from '../assets/MacBook Air M1.png'
import dellLatitudeImage from '../assets/Dell Latitude 5410.png'
import soundcoreP40iImage from '../assets/Soundcore P40i.png'
import whCh520Image from '../assets/WH-CH520 Wireless.png'
import hisense55A6KImage from '../assets/55A6K 4K UHD Smart TV.png'
import q6500gImage from '../assets/Q6500G 50" QLED.png'
import s55hSoundbarImage from '../assets/S55H Soundbar 2.1ch.png'
import mxMaster3Image from '../assets/MX Master 3 Wireless Mouse.png'
import powerCore10000Image from '../assets/PowerCore 10000 Portable Charger.png'

export const categories = [
  { id: 'laptops', name: 'Laptops', icon: 'laptop' },
  { id: 'smartphones', name: 'Smartphones', icon: 'phone' },
  { id: 'audio', name: 'Audio & Speakers', icon: 'headphones' },
  { id: 'tv-appliances', name: 'TVs & Appliances', icon: 'tv' },
  { id: 'accessories', name: 'Accessories', icon: 'accessory' },
]

export const products = [
  {
    id: 'p1',
    category: 'laptops',
    brand: 'HP',
    name: 'HP EliteBook 840 G6',
    image: hpEliteBookImage,
    specs: ['Core i5, 10th Gen', '16GB RAM / 512GB SSD', '14" FHD'],
    price: 62000,
    oldPrice: 68000,
    badge: 'Deal',
  },
  {
    id: 'p2',
    category: 'laptops',
    brand: 'Apple',
    name: 'MacBook Air M1',
    image: macBookAirImage,
    specs: ['Apple M1 chip', '8GB RAM / 256GB SSD', '13.3" Retina'],
    price: 95000,
  },
  {
    id: 'p3',
    category: 'laptops',
    brand: 'Dell',
    name: 'Dell Latitude 5410',
    image: dellLatitudeImage,
    specs: ['Core i7, 10th Gen', '16GB RAM / 256GB SSD', '14" FHD'],
    price: 58000,
    badge: 'New',
  },
  {
    id: 'p4',
    category: 'smartphones',
    brand: 'Apple',
    name: 'iPhone 13',
    image: iPhone13Image,
    specs: ['128GB storage', '6.1" Super Retina', 'Dual camera'],
    price: 68000,
  },
  {
    id: 'p5',
    category: 'smartphones',
    brand: 'Samsung',
    name: 'Galaxy A55 5G',
    image: galaxyA55Image,
    specs: ['256GB storage', '6.6" Super AMOLED', '50MP camera'],
    price: 42000,
    oldPrice: 46000,
    badge: 'Deal',
  },
  {
    id: 'p6',
    category: 'smartphones',
    brand: 'Tecno',
    name: 'Camon 30 Pro',
    image: camon30ProImage,
    specs: ['256GB storage', '6.7" AMOLED', '50MP OIS camera'],
    price: 28500,
  },
  {
    id: 'p7',
    category: 'audio',
    brand: 'Sony',
    name: 'WH-CH520 Wireless',
    image: whCh520Image,
    specs: ['Up to 50h battery', 'Bluetooth 5.2', 'On-ear'],
    price: 6000,
  },
  {
    id: 'p8',
    category: 'audio',
    brand: 'Anker',
    name: 'Soundcore P40i',
    image: soundcoreP40iImage,
    specs: ['ANC earbuds', 'Up to 45h total', 'IPX5'],
    price: 5500,
    badge: 'New',
  },
  {
    id: 'p9',
    category: 'audio',
    brand: 'TCL',
    name: 'S55H Soundbar 2.1ch',
    image: s55hSoundbarImage,
    specs: ['Built-in subwoofer', 'HDMI ARC', 'Bluetooth'],
    price: 17500,
  },
  {
    id: 'p10',
    category: 'tv-appliances',
    brand: 'Hisense',
    name: '55A6K 4K UHD Smart TV',
    image: hisense55A6KImage,
    specs: ['55" 4K UHD', 'Frameless design', 'VIDAA smart OS'],
    price: 54000,
    oldPrice: 58000,
    badge: 'Deal',
  },
  {
    id: 'p11',
    category: 'tv-appliances',
    brand: 'Skyworth',
    name: 'Q6500G 50" QLED',
    image: q6500gImage,
    specs: ['50" QLED 4K', 'Google TV', 'Dolby Audio'],
    price: 47000,
  },
  {
    id: 'p12',
    category: 'accessories',
    brand: 'Apple',
    name: 'Apple Pencil (USB-C)',
    image: applePencilImage,
    specs: ['Tilt & pressure sensitive', 'USB-C charging', 'iPad compatible'],
    price: 14500,
  },
  {
    id: 'p13',
    category: 'accessories',
    brand: 'Logitech',
    name: 'MX Master 3 Wireless Mouse',
    image: mxMaster3Image,
    specs: ['Ergonomic design', 'Wireless connectivity', 'Long battery life'],
    price: 8500,
  },
  {
    id: 'p14',
    category: 'accessories',
    brand: 'Anker',
    name: 'PowerCore 10000 Portable Charger',
    image: powerCore10000Image,
    specs: ['10,000mAh capacity', 'Compact design', 'Fast charging'],
    price: 4000,
  },


]

export const getProductsByCategory = (categoryId) =>
  products.filter((p) => p.category === categoryId)
