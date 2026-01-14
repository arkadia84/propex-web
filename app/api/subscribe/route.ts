import { NextResponse } from "next/server";
import { beehiivAPI } from "@/app/_libs/axios";

export async function POST(req: Request) {
  try {
    const { email, attribution } = await req.json();

    // Validate email
    if (!email || !email.trim()) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Validate environment variables
    if (!process.env.NEXT_PUBLIC_BEEHIIV_API_KEY) {
      // console.error("NEXT_PUBLIC_BEEHIIV_API_KEY is not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    if (!process.env.NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID) {
      // console.error("NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID is not set");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    // Prepare request body - only include valid attribution fields
    const requestBody: { email: string; [key: string]: string | null } = {
      email: email.trim(),
    };

    // Only add attribution fields if they exist and are valid
    if (attribution && typeof attribution === "object") {
      const validAttributionFields = [
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_term",
        "utm_content",
        "referrer",
      ];

      validAttributionFields.forEach((field) => {
        if (attribution[field] !== null && attribution[field] !== undefined) {
          requestBody[field] = attribution[field];
        }
      });
    }

    try {
      const beehiivRes = await beehiivAPI.post("/subscriptions", requestBody);
      return NextResponse.json(beehiivRes.data);
    } catch (error: unknown) {
      const axiosError = error as {
        response?: { status?: number; data?: unknown };
        message?: string;
      };
      const status = axiosError.response?.status;
      const errorBody = axiosError.response?.data as {
        message?: string;
        errors?: Array<{ message?: string }>;
      } | null;

      // console.error("Beehiiv API Error:", {
      //   status,
      //   error: errorBody,
      //   email: email.trim(),
      // });

      // Provide more specific error messages
      let errorMessage = "Failed to subscribe";
      if (errorBody?.message) {
        errorMessage = errorBody.message;
      } else if (status === 401) {
        errorMessage = "Invalid API credentials";
      } else if (status === 404) {
        errorMessage = "Publication not found";
      } else if (status === 422) {
        errorMessage =
          errorBody?.errors?.[0]?.message || "Invalid subscription data";
      } else if (status && status >= 500) {
        errorMessage = "Beehiiv service is temporarily unavailable";
      } else if (axiosError.message) {
        errorMessage = axiosError.message;
      }

      return NextResponse.json({ error: errorMessage }, { status: 400 });
    }
  } catch (err) {
    // console.error("Subscription API Error:", err);
    const errorMessage =
      err instanceof Error ? err.message : "An unexpected error occurred";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
