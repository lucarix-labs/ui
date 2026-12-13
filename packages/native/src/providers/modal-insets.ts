import { createContext } from "react";
import type { SafeAreaInsets } from "../components/mobile-layout.js";

// React Native renders Modal in a separate window, outside the screen's padding.
export const ModalInsets = createContext<SafeAreaInsets | null>(null);
