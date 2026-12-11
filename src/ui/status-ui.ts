export type StatusErrorReason = "offline" | "error";

export interface StatusUi {
  showLoading: () => void;
  hide: () => void;
  showError: (reason?: StatusErrorReason) => void;
  showStorageNotice: () => void;
}

export function createStatusUi(documentRoot: Document = document): StatusUi {
  const appStatus = getRequiredElement<HTMLElement>(documentRoot, "#app-status");
  const loadingState = getRequiredElement<HTMLElement>(documentRoot, "#loading-state");
  const errorState = getRequiredElement<HTMLElement>(documentRoot, "#error-state");
  const errorEyebrow = getRequiredElement<HTMLElement>(documentRoot, "#error-eyebrow");
  const errorTitle = getRequiredElement<HTMLElement>(documentRoot, "#error-title");
  const errorMessage = getRequiredElement<HTMLElement>(documentRoot, "#error-message");
  const storageNotice = getRequiredElement<HTMLElement>(documentRoot, "#storage-notice");
  let storageNoticeTimeout: number | undefined;

  function showStorageNotice(): void {
    storageNotice.hidden = false;
    window.clearTimeout(storageNoticeTimeout);
    storageNoticeTimeout = window.setTimeout(() => {
      storageNotice.hidden = true;
    }, 6500);
  }

  function showLoading(): void {
    appStatus.hidden = false;
    loadingState.hidden = false;
    errorState.hidden = true;
  }

  function hide(): void {
    appStatus.hidden = true;
  }

  function showError(reason: StatusErrorReason = "error"): void {
    appStatus.hidden = false;
    loadingState.hidden = true;
    errorState.hidden = false;

    const isOffline = reason === "offline" || !navigator.onLine;

    errorEyebrow.textContent = isOffline
      ? "YOU ARE OFFLINE"
      : "WEATHER UNAVAILABLE";

    errorTitle.textContent = isOffline
      ? "The sky is out of reach"
      : "The forecast took a pause";

    errorMessage.textContent = isOffline
      ? "Atmos needs an internet connection to refresh the forecast."
      : "We could not refresh the forecast right now. Please try again in a moment.";
  }

  return {
    showLoading,
    hide,
    showError,
    showStorageNotice,
  };
}

function getRequiredElement<T extends Element>(
  documentRoot: Document,
  selector: string,
): T {
  const element = documentRoot.querySelector<T>(selector);

  if (!element) {
    throw new Error(`Required status UI element was not found: ${selector}`);
  }

  return element;
}
