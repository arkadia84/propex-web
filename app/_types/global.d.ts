declare global {
  interface Window {
    beehiiv?: {
      attribution?: {
        utm_source?: string | null;
        utm_medium?: string | null;
        utm_campaign?: string | null;
        utm_term?: string | null;
        utm_content?: string | null;
        referrer?: string | null;
      };
    };
  }
}

export {};
