
export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'Burgers' | 'Bowls' | 'Sides' | 'Drinks' | 'Desserts';
  options?: string[];
}

export interface CartItem extends MenuItem {
  quantity: number;
  selectedOption?: string;
}

export interface GameState {
  score: number;
  highScore: number;
  isGameOver: boolean;
  isPlaying: boolean;
}
