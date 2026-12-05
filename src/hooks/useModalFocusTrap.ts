import { useEffect, RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

interface UseModalFocusTrapOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  restoreFocus?: boolean;
  autoFocus?: boolean;
}

export function useModalFocusTrap({
  isOpen,
  containerRef,
  onClose,
  restoreFocus = true,
  autoFocus = true,
}: UseModalFocusTrapOptions) {
  useEffect(() => {
    if (!isOpen) return;

    const previousFocused = document.activeElement as HTMLElement | null;

    const getFocusableElements = (): HTMLElement[] => {
      const container = containerRef.current;
      if (!container) return [];
      const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      return nodes.filter((el) => {
        if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") {
          return false;
        }
        const style = window.getComputedStyle(el);
        return style.display !== "none" && style.visibility !== "hidden";
      });
    };

    const focusTimer = window.setTimeout(() => {
      if (!autoFocus) return;
      const container = containerRef.current;
      if (!container) return;
      // If focus is already inside the container, keep it
      if (container.contains(document.activeElement) && document.activeElement !== container) {
        return;
      }
      const focusables = getFocusableElements();
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    }, 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key !== "Tab") return;

      const container = containerRef.current;
      if (!container) return;

      const focusables = getFocusableElements();
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !container.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }

      if (e.shiftKey) {
        if (active === first || active === container) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown, true);
      if (
        restoreFocus &&
        previousFocused &&
        typeof previousFocused.focus === "function" &&
        document.contains(previousFocused)
      ) {
        window.requestAnimationFrame(() => {
          previousFocused.focus();
        });
      }
    };
  }, [isOpen, containerRef, onClose, restoreFocus, autoFocus]);
}
