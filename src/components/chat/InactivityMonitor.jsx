import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AUTO_LOGOUT_MS, LOGOUT_WARNING_MS } from "@/components/utils/presence";

export default function InactivityMonitor({ isActive, onLogout, onStayActive }) {
  const [showWarning, setShowWarning] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (!isActive) return;

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    const resetTimer = () => {
      setLastActivity(Date.now());
      setShowWarning(false);
      setCountdown(30);
    };

    events.forEach(event => {
      document.addEventListener(event, resetTimer);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;

    const checkInactivity = setInterval(() => {
      const inactiveTime = Date.now() - lastActivity;

      // Show warning 1 minute before logout
      if (inactiveTime >= LOGOUT_WARNING_MS && !showWarning) {
        setShowWarning(true);
      }

      // Auto logout after 30 minutes
      if (inactiveTime >= AUTO_LOGOUT_MS) {
        onLogout();
      }
    }, 1000);

    return () => clearInterval(checkInactivity);
  }, [lastActivity, showWarning, isActive, onLogout]);

  useEffect(() => {
    if (!showWarning) return;

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          onLogout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, [showWarning, onLogout]);

  const handleStayActive = () => {
    setLastActivity(Date.now());
    setShowWarning(false);
    setCountdown(30);
    onStayActive();
  };

  return (
    <Dialog open={showWarning} onOpenChange={(open) => !open && handleStayActive()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Si še tukaj?</DialogTitle>
          <DialogDescription>
            Zaznal sem neaktivnost. Če ne boš odgovoril/a v naslednjih {countdown} sekundah, te bom avtomatsko odjavil/a.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center gap-2">
          <Button
            onClick={handleStayActive}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
          >
            Ostani prijavljen/a
          </Button>
          <Button
            onClick={onLogout}
            variant="outline"
          >
            Odjavi me
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}