'use client';

import { useEffect } from 'react';
import { Provider } from 'react-redux';
import store from '@/store';
import { restoreAuthAction } from '@/store/actions/authActions';
import type { AppDispatch } from '@/store';

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    (store.dispatch as AppDispatch)(restoreAuthAction());
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
