import { configureStore } from "@reduxjs/toolkit";
import commandesReducer from "./commandesSlice";

export const store = configureStore({
  reducer: {
    commandes: commandesReducer, // ghadi n-9rawha b state.commandes.liste
  },
});
