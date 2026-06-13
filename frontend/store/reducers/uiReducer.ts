import type { UIState } from '@/types';
export type { UIState };

// Action type constants
export const UI_TOGGLE_SIDEBAR = 'UI_TOGGLE_SIDEBAR';
export const UI_SET_SIDEBAR = 'UI_SET_SIDEBAR';
export const UI_SET_RECORDING = 'UI_SET_RECORDING';
export const UI_SET_UPLOADING = 'UI_SET_UPLOADING';

interface ToggleSidebarAction {
  type: typeof UI_TOGGLE_SIDEBAR;
}
interface SetSidebarAction {
  type: typeof UI_SET_SIDEBAR;
  payload: boolean;
}
interface SetRecordingAction {
  type: typeof UI_SET_RECORDING;
  payload: boolean;
}
interface SetUploadingAction {
  type: typeof UI_SET_UPLOADING;
  payload: boolean;
}

export type UIAction =
  | ToggleSidebarAction
  | SetSidebarAction
  | SetRecordingAction
  | SetUploadingAction;

const initialState: UIState = {
  sidebarOpen: true,
  isRecording: false,
  isUploading: false,
};

export function uiReducer(state = initialState, action: UIAction): UIState {
  switch (action.type) {
    case UI_TOGGLE_SIDEBAR:
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case UI_SET_SIDEBAR:
      return { ...state, sidebarOpen: action.payload };

    case UI_SET_RECORDING:
      return { ...state, isRecording: action.payload };

    case UI_SET_UPLOADING:
      return { ...state, isUploading: action.payload };

    default:
      return state;
  }
}
