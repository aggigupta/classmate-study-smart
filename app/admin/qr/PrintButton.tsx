"use client";
// A button that opens the browser's Print window. It must run in the browser,
// so this small part is a "client" component.

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-red">
      Print this QR code
    </button>
  );
}
