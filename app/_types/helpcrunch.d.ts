declare global {
  interface Window {
    helpcrunchSettings: {
      organization: string;
      appId: string;
      loadImmediately?: boolean;
      enableWidget?: boolean;
    };
    HelpCrunch: {
      (command: string, ...args: any[]): void;
      q: any[];
    };
  }
}

export {};
