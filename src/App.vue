<template>
  <router-view />
</template>

<style>
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  * {
    box-sizing: border-box;
  }

  html {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
  }

  body {
    @apply bg-canvas font-sans text-ink;
  }

  button:disabled,
  [aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 0.4;
  }

  :focus-visible {
    outline: 2px solid #087f5b;
    outline-offset: 2px;
  }
}

@layer components {
  /* Feedback on press, not on release */
  .pressable {
    transition: transform 100ms ease-out, background-color 150ms ease,
      color 150ms ease;
  }
  .pressable:active:not(:disabled) {
    transform: scale(0.97);
  }

  .btn {
    @apply pressable inline-flex h-11 items-center justify-center gap-2 rounded-control px-[18px] text-sm font-semibold;
  }
  .btn-primary {
    @apply btn bg-brand text-white hover:bg-brand-dark;
  }
  .btn-secondary {
    @apply btn bg-hairline text-ink hover:bg-line;
  }
  .btn-ghost {
    @apply btn bg-transparent text-ink hover:bg-hairline;
  }
  .btn-icon {
    @apply pressable inline-flex h-9 w-9 items-center justify-center rounded-[9px] bg-canvas text-ink hover:bg-line;
  }
  .btn-icon-danger {
    @apply pressable inline-flex h-9 w-9 items-center justify-center rounded-[9px] bg-danger-soft text-danger hover:bg-[#F8DCDA];
  }

  .card {
    @apply rounded-card bg-white shadow-card;
  }

  .field-label {
    @apply text-[13px] font-semibold text-ink;
  }
  .field {
    @apply flex h-[52px] items-center gap-2.5 rounded-[14px] border border-[#D2D2D7] bg-white px-3.5 transition-shadow;
  }
  .field:focus-within {
    @apply border-brand;
    box-shadow: 0 0 0 4px rgba(8, 127, 91, 0.15);
  }
  .field input {
    @apply min-w-0 flex-grow border-0 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted;
  }

  .eyebrow {
    @apply text-xs font-semibold uppercase tracking-[0.04em] text-muted;
  }

  .segmented {
    @apply flex gap-0.5 rounded-[11px] bg-fill p-[3px];
  }
  .segmented > button {
    @apply pressable h-9 min-w-[88px] rounded-lg px-3.5 text-[13px] font-medium text-ink;
  }
  .segmented > button[aria-pressed="true"],
  .segmented > button[aria-selected="true"] {
    @apply bg-white font-semibold shadow-segment;
  }

  .material {
    background: rgba(255, 255, 255, 0.72);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    backdrop-filter: blur(20px) saturate(180%);
  }
}

/* Sheet: enters and leaves along the same edge it came from */
.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 400ms ease;
}
.sheet-leave-active {
  transition-duration: 280ms;
}
.sheet-enter-active .sheet-panel {
  transition: transform 400ms cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-leave-active .sheet-panel {
  transition: transform 280ms cubic-bezier(0.32, 0.72, 0, 1);
}
.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}
.sheet-enter-from .sheet-panel,
.sheet-leave-to .sheet-panel {
  transform: translateX(calc(100% + 24px));
}

/* Route content cross-fade */
.page-enter-active {
  transition: opacity 200ms ease, transform 300ms cubic-bezier(0.32, 0.72, 0, 1);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

@media (prefers-reduced-motion: reduce) {
  .sheet-enter-from .sheet-panel,
  .sheet-leave-to .sheet-panel,
  .page-enter-from {
    transform: none;
  }
  .pressable:active:not(:disabled) {
    transform: none;
  }
}

@media (prefers-reduced-transparency: reduce) {
  .material {
    background: #ffffff;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* Toasts and confirm dialogs in the same visual language */
:root {
  --toastify-font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text",
    Inter, system-ui, sans-serif;
  --toastify-color-success: #087f5b;
  --toastify-color-error: #b42318;
}
.Toastify__toast {
  border-radius: 14px;
}
.swal2-popup {
  border-radius: 20px !important;
  font-family: inherit !important;
}
.swal2-styled {
  border-radius: 12px !important;
  font-weight: 600 !important;
}
</style>
