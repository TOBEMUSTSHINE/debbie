import { useEffect, useRef, useState } from "react";

export function useOffCanvas() {
  const [isMobileMenuVisible, setIsMobileMenuVisible] = useState(false);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  function hamburgerToggle() {
    setIsMobileMenuVisible((v) => !v);
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        sidebarRef.current &&
        !sidebarRef.current.contains(target) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(target)
      ) {
        setIsMobileMenuVisible(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return {
    isMobileMenuVisible,
    setIsMobileMenuVisible,
    hamburgerToggle,
    hamburgerRef,
    sidebarRef,
  };
}
