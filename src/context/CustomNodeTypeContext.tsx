import { createContext, useContext } from 'react';
import type { CustomNodeTypeDef } from '../types';

export interface CustomNodeTypeContextValue {
  typeDefs: CustomNodeTypeDef[];
}

export const CustomNodeTypeContext = createContext<CustomNodeTypeContextValue>({
  typeDefs: [],
});

export function useCustomNodeTypes() {
  return useContext(CustomNodeTypeContext);
}
