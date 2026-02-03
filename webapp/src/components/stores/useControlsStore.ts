'use client';

import { useEffect } from 'react';
import { create } from 'zustand';

type ControlKeys = {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
  boost: boolean;
  lookBack: boolean;
};

type ControlState = {
  keys: ControlKeys;
  setKey: (key: keyof ControlKeys, value: boolean) => void;
};

const initialKeys: ControlKeys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  brake: false,
  boost: false,
  lookBack: false,
};

export const useControlsStore = create<ControlState>((set) => ({
  keys: initialKeys,
  setKey: (key, value) =>
    set((state) => ({
      keys: {
        ...state.keys,
        [key]: value,
      },
    })),
}));

const KEY_MAP: Record<string, keyof ControlKeys> = {
  KeyW: 'forward',
  ArrowUp: 'forward',
  KeyS: 'backward',
  ArrowDown: 'backward',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  Space: 'brake',
  ShiftLeft: 'boost',
  ShiftRight: 'boost',
  KeyQ: 'lookBack',
  KeyE: 'lookBack',
};

declare global {
  interface Window {
    __NYC_RACER_KEYBINDINGS__?: boolean;
  }
}

export function useKeyboardControls() {
  const keys = useControlsStore((state) => state.keys);
  const setKey = useControlsStore((state) => state.setKey);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.__NYC_RACER_KEYBINDINGS__) return;

    const body = window.document.body;
    if (!body.hasAttribute('tabindex')) {
      body.setAttribute('tabindex', '-1');
    }

    window.__NYC_RACER_KEYBINDINGS__ = true;

    const down = (event: KeyboardEvent) => {
      const action = KEY_MAP[event.code];
      if (action) {
        event.preventDefault();
        setKey(action, true);
      }
    };

    const up = (event: KeyboardEvent) => {
      const action = KEY_MAP[event.code];
      if (action) {
        setKey(action, false);
      }
    };

    const blur = () => {
      const actions = new Set<keyof ControlKeys>(Object.values(KEY_MAP));
      actions.forEach((action) => {
        setKey(action, false);
      });
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);

    return () => {
      delete window.__NYC_RACER_KEYBINDINGS__;
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [setKey]);

  return keys;
}
