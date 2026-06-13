// eslint-disable-next-line @typescript-eslint/no-require-imports
const { legacy_createStore, combineReducers, applyMiddleware } = require('redux');
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { thunk } = require('redux-thunk');

import { authReducer } from './reducers/authReducer';
import { chatReducer } from './reducers/chatReducer';
import { uiReducer } from './reducers/uiReducer';
import type { AuthState } from './reducers/authReducer';
import type { ChatState } from './reducers/chatReducer';
import type { UIState } from './reducers/uiReducer';
import type { ThunkDispatch, ThunkAction } from 'redux-thunk';
import type { AnyAction } from 'redux';

const rootReducer = combineReducers({
  auth: authReducer,
  chat: chatReducer,
  ui: uiReducer,
});

export type RootState = {
  auth: AuthState;
  chat: ChatState;
  ui: UIState;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const store = legacy_createStore(rootReducer, applyMiddleware(thunk)) as any;

export type AppDispatch = ThunkDispatch<RootState, undefined, AnyAction>;
export type AppThunk<R = void> = ThunkAction<R, RootState, undefined, AnyAction>;

export default store;
