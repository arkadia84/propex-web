"use client";

import { useEffect, useState, useCallback } from "react";
import { checkWaitlist, joinWaitlist, leaveWaitlist } from "@/app/_services/property";
import { toast } from "react-hot-toast";

export function usePropertyWaitlist(propertyId?: number, isComingSoon?: boolean) {
  const [isInWaitingList, setIsInWaitingList] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch waitlist status
  const fetchWaitlist = useCallback(async () => {
    if (!propertyId || !isComingSoon) {
      setLoading(false);
      return;
    }

    try {
      const res = await checkWaitlist({ id: propertyId });
      setIsInWaitingList(res.data);
    } catch (e) {
      console.log("Failed to fetch waitlist:", e);
    } finally {
      setLoading(false);
    }
  }, [propertyId, isComingSoon]);

  // Run once
  useEffect(() => {
    fetchWaitlist();
  }, [fetchWaitlist]);

  // Toggle waitlist
  const toggleWaitlist = async () => {
    if (!propertyId || !isComingSoon) return;

    const data = { id: propertyId };

    try {
      if (!isInWaitingList) {
        const res = await joinWaitlist(data);
        toast.success("Joined waitlist");
        setIsInWaitingList(res.data);
      }
    } catch (e) {
      console.log("Waitlist toggle error:", e);
    }
  };

  return {
    isInWaitingList,
    toggleWaitlist,
    loading,
  };
}
