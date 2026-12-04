import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Heart, QrCode, X } from "lucide-react";
import { APP_CONFIG } from "../lib/appConfig";
import { httpsUrl } from "../lib/registry";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog className="modal ui-card" ref={dialog} onClose={onClose} aria-labelledby="modal-title">
      <div className="modal__heading">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function qrUrl(value?: string) {
  if (!value) return;
  if (/^[a-zA-Z0-9._-]+(?:\/[a-zA-Z0-9._-]+)*$/.test(value) &&
      !value.split("/").some((part) => part === "." || part === "..")) return import.meta.env.BASE_URL + value;
  return httpsUrl(value);
}

export default function SupportModal({ onClose }: { onClose: () => void }) {
  const [region, setRegion] = useState<"india" | "international">("india");
  const upiId = import.meta.env.VITE_UPI_ID?.trim();
  const qr = qrUrl(import.meta.env.VITE_UPI_QR_URL);
  const international = httpsUrl(import.meta.env.VITE_SUPPORT_URL);
  const paymentLink = upiId && /^[\w.-]+@[\w.-]+$/.test(upiId)
    ? "upi://pay?" + new URLSearchParams({ pa: upiId, pn: APP_CONFIG.APP_NAME }).toString()
    : undefined;

  return (
    <Modal title={"Support " + APP_CONFIG.APP_NAME} onClose={onClose}>
      <div className="support__tabs" role="group" aria-label="Support region">
        <button type="button" aria-pressed={region === "india"} onClick={() => setRegion("india")}>India · UPI</button>
        <button type="button" aria-pressed={region === "international"} onClick={() => setRegion("international")}>International</button>
      </div>
      {region === "india" ? (
        <div className="support__panel">
          {qr ? <img className="support__qr" src={qr} alt="UPI payment QR code" /> :
            <span className="support__symbol"><QrCode size={36} aria-hidden="true" /></span>}
          <p>{qr ? "Scan the QR code to send a tip." : paymentLink ? "Open your UPI app to send a tip." : "UPI support is not configured yet."}</p>
          {paymentLink && <a className="ui-btn-primary" href={paymentLink}>Open UPI app</a>}
        </div>
      ) : (
        <div className="support__panel">
          <span className="support__symbol"><Heart size={32} aria-hidden="true" /></span>
          <p>{international ? "Send a one-time tip through the support page." : "The international tip link is not configured yet."}</p>
          {international && <a className="ui-btn-primary" href={international}>Open support page</a>}
        </div>
      )}
    </Modal>
  );
}
