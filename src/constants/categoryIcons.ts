import { ArrowDownLeft, ArrowUpRight, Banknote, CarFront, Coffee, GraduationCap, HeartPulse, House, Plane, ShoppingBag, ShoppingBasket, Smartphone, Wallet, Zap } from 'lucide-react-native';

export const categoryIcon: Record<string, typeof Wallet> = {
  food: Coffee, groceries: ShoppingBasket, rent: House, shopping: ShoppingBag, travel: Plane,
  healthcare: HeartPulse, utilities: Zap, education: GraduationCap, transport: CarFront, salary: Banknote,
  personal_care: Smartphone, income: ArrowDownLeft, expense: ArrowUpRight,
};
