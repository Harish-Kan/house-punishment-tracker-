import { createContext, useContext } from 'react';

/** Lets other parts of the wheel page (e.g. "Your Charges") ask the wheel to animate a reroll. */
export interface WheelController {
  reroll(spinId: string): void;
  busy: boolean;
}

export const WheelControllerContext = createContext<WheelController | null>(null);

export const useWheelController = () => useContext(WheelControllerContext);
