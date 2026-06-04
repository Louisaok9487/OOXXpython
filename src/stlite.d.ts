declare module '@stlite/mountable' {
  export function mount(options: any, element: HTMLElement): void;
}

interface Window {
  stlite: {
    mount: (options: any, element: HTMLElement) => void;
  };
}
